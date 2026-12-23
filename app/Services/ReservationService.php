<?php

namespace App\Services;

use App\Enums\ReservationStatus;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReservationService
{
    /**
     * Check whether two half-open intervals [startA, endA) and [startB, endB) overlap.
     */
    public static function intervalsOverlap(string $startA, string $endA, string $startB, string $endB): bool
    {
        return $startA < $endB && $endA > $startB;
    }

    /**
     * Validate that start_time and end_time form a valid half-open interval [start, end).
     */
    public function assertValidTimeInterval(string $startTime, string $endTime): void
    {
        if (! preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $startTime) || ! preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $endTime)) {
            throw ValidationException::withMessages([
                'start_time' => 'Le format des horaires doit être HH:MM.',
            ]);
        }

        if ($startTime >= $endTime) {
            throw ValidationException::withMessages([
                'end_time' => 'L\'heure de fin doit être strictement postérieure à l\'heure de début.',
            ]);
        }
    }

    /**
     * Check if a room is available for [startTime, endTime) on the given date.
     */
    public function isRoomAvailable(
        int $roomId,
        string $date,
        string $startTime,
        string $endTime,
        ?int $excludeReservationId = null
    ): bool {
        $this->assertValidTimeInterval($startTime, $endTime);

        return ! Reservation::query()
            ->overlapping($roomId, $date, $startTime, $endTime, $excludeReservationId)
            ->exists();
    }

    /**
     * Create a new pending reservation inside an atomic lock + database transaction
     * to prevent double-booking under concurrent requests.
     */
    public function createReservation(
        User $user,
        Room $room,
        string $date,
        string $startTime,
        string $endTime,
        string $reason
    ): Reservation {
        $this->assertValidTimeInterval($startTime, $endTime);

        $lockKey = sprintf('reservation:room:%d:date:%s', $room->id, $date);

        return Cache::lock($lockKey, 10)->block(5, function () use ($user, $room, $date, $startTime, $endTime, $reason): Reservation {
            return DB::transaction(function () use ($user, $room, $date, $startTime, $endTime, $reason): Reservation {
                $lockedRoom = Room::query()->whereKey($room->id)->lockForUpdate()->first();

                if (! $lockedRoom || ! $lockedRoom->is_active) {
                    throw ValidationException::withMessages([
                        'room_id' => 'Cet espace n\'est actuellement pas disponible à la réservation.',
                    ]);
                }

                $hasConflict = Reservation::query()
                    ->overlapping($lockedRoom->id, $date, $startTime, $endTime)
                    ->lockForUpdate()
                    ->exists();

                if ($hasConflict) {
                    throw ValidationException::withMessages([
                        'start_time' => 'Ce créneau horaire est déjà occupé ou en attente de validation pour cet espace.',
                    ]);
                }

                return Reservation::query()->create([
                    'user_id' => $user->id,
                    'room_id' => $lockedRoom->id,
                    'reservation_date' => $date,
                    'start_time' => $startTime,
                    'end_time' => $endTime,
                    'reason' => trim($reason),
                    'status' => ReservationStatus::Pending,
                ]);
            }, 3);
        });
    }

    /**
     * Approve a reservation with transactional lock and conflict re-verification.
     */
    public function approveReservation(Reservation $reservation, User $admin, ?string $adminNote = null): Reservation
    {
        $date = $reservation->reservation_date->format('Y-m-d');
        $lockKey = sprintf('reservation:room:%d:date:%s', $reservation->room_id, $date);

        return Cache::lock($lockKey, 10)->block(5, function () use ($reservation, $admin, $adminNote, $date): Reservation {
            return DB::transaction(function () use ($reservation, $admin, $adminNote, $date): Reservation {
                /** @var Reservation $locked */
                $locked = Reservation::query()->with('room')->whereKey($reservation->id)->lockForUpdate()->firstOrFail();

                if ($locked->status === ReservationStatus::Canceled) {
                    throw ValidationException::withMessages([
                        'status' => 'Impossible d\'approuver une réservation déjà annulée par l\'utilisateur.',
                    ]);
                }

                if ($locked->status === ReservationStatus::Approved) {
                    throw ValidationException::withMessages([
                        'status' => 'Cette demande de réservation est déjà approuvée.',
                    ]);
                }

                if (! $locked->room || ! $locked->room->is_active) {
                    throw ValidationException::withMessages([
                        'room_id' => 'Impossible d\'approuver cette demande car l\'espace est désactivé.',
                    ]);
                }

                $hasConflict = Reservation::query()
                    ->overlapping(
                        $locked->room_id,
                        $date,
                        $locked->start_time,
                        $locked->end_time,
                        $locked->id
                    )
                    ->lockForUpdate()
                    ->exists();

                if ($hasConflict) {
                    throw ValidationException::withMessages([
                        'status' => 'Conflit détecté : un autre créneau actif ou en attente chevauche cette réservation.',
                    ]);
                }

                $locked->update([
                    'status' => ReservationStatus::Approved,
                    'admin_note' => $adminNote !== null && trim($adminNote) !== '' ? trim($adminNote) : null,
                    'reviewed_by' => $admin->id,
                    'reviewed_at' => now(),
                ]);

                return $locked->fresh(['user', 'room', 'reviewer']);
            }, 3);
        });
    }

    /**
     * Reject a reservation with an administrative note.
     */
    public function rejectReservation(Reservation $reservation, User $admin, ?string $adminNote = null): Reservation
    {
        return DB::transaction(function () use ($reservation, $admin, $adminNote): Reservation {
            /** @var Reservation $locked */
            $locked = Reservation::query()->whereKey($reservation->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === ReservationStatus::Canceled) {
                throw ValidationException::withMessages([
                    'status' => 'Impossible de refuser une réservation déjà annulée par l\'utilisateur.',
                ]);
            }

            if ($locked->status === ReservationStatus::Rejected) {
                throw ValidationException::withMessages([
                    'status' => 'Cette demande de réservation est déjà refusée.',
                ]);
            }

            $locked->update([
                'status' => ReservationStatus::Rejected,
                'admin_note' => $adminNote !== null && trim($adminNote) !== '' ? trim($adminNote) : null,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
            ]);

            return $locked->fresh(['user', 'room', 'reviewer']);
        }, 3);
    }

    /**
     * Cancel an eligible reservation by its owner.
     */
    public function cancelReservation(Reservation $reservation): Reservation
    {
        return DB::transaction(function () use ($reservation): Reservation {
            /** @var Reservation $locked */
            $locked = Reservation::query()->whereKey($reservation->id)->lockForUpdate()->firstOrFail();

            if (! $locked->canBeCanceledByUser()) {
                throw ValidationException::withMessages([
                    'status' => 'Cette réservation ne peut plus être annulée dans son état actuel.',
                ]);
            }

            $locked->update([
                'status' => ReservationStatus::Canceled,
                'canceled_at' => now(),
            ]);

            return $locked->fresh(['room']);
        }, 3);
    }
}
