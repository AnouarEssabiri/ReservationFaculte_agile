<?php

namespace App\Services;

use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReservationService
{
    public function blockers(Room $room, string $date, string $start, string $end, ?int $except = null): Builder
    {
        $start = strlen($start) === 5 ? $start . ':00' : $start;
        $end = strlen($end) === 5 ? $end . ':00' : $end;
        return Reservation::query()->where('room_id', $room->id)->whereDate('date', $date)
            ->whereIn('status', [Reservation::PENDING, Reservation::APPROVED])
            ->where('start_time', '<', $end)->where('end_time', '>', $start)
            ->when($except, fn(Builder $query) => $query->whereKeyNot($except));
    }

    public function reserve(User $user, Room $room, array $data): Reservation
    {
        return DB::transaction(function () use ($user, $room, $data) {
            $room = Room::query()->whereKey($room->id)->lockForUpdate()->firstOrFail();
            if (! $room->is_active) {
                throw ValidationException::withMessages(['room' => 'Cet espace est désactivé.']);
            }
            if ($this->blockers($room, $data['date'], $data['start_time'], $data['end_time'])->exists()) {
                throw ValidationException::withMessages(['slot' => 'Ce créneau vient d’être réservé. Choisissez un autre horaire.']);
            }
            return Reservation::create([
                ...$data,
                'start_time' => $data['start_time'] . ':00',
                'end_time' => $data['end_time'] . ':00',
                'user_id' => $user->id,
                'room_id' => $room->id,
                'status' => Reservation::PENDING,
            ]);
        }, 5);
    }

    public function decide(Reservation $reservation, string $status, ?string $note): void
    {
        DB::transaction(function () use ($reservation, $status, $note) {
            $reservation = Reservation::query()->whereKey($reservation->id)->lockForUpdate()->firstOrFail();
            if ($reservation->status !== Reservation::PENDING) {
                throw ValidationException::withMessages(['status' => 'Cette demande a déjà été traitée.']);
            }
            if ($status === Reservation::APPROVED && $this->blockers($reservation->room, $reservation->date->format('Y-m-d'), $reservation->start_time, $reservation->end_time, $reservation->id)->exists()) {
                throw ValidationException::withMessages(['status' => 'Un autre créneau actif bloque cette approbation.']);
            }
            $reservation->update(['status' => $status, 'admin_note' => $note]);
        }, 5);
    }

    public function cancel(Reservation $reservation): void
    {
        DB::transaction(function () use ($reservation) {
            $reservation = Reservation::query()->whereKey($reservation->id)->lockForUpdate()->firstOrFail();
            if (! in_array($reservation->status, [Reservation::PENDING, Reservation::APPROVED], true)) {
                throw ValidationException::withMessages(['status' => 'Cette réservation ne peut plus être annulée.']);
            }
            $reservation->update(['status' => Reservation::CANCELED]);
        }, 5);
    }
}
