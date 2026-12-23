<?php

namespace Database\Factories;

use App\Enums\ReservationStatus;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Reservation>
 */
class ReservationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'room_id' => Room::factory(),
            'reservation_date' => now()->addDays(fake()->numberBetween(1, 14))->format('Y-m-d'),
            'start_time' => '09:00',
            'end_time' => '11:00',
            'reason' => 'Séance de travaux dirigés et soutenance de projet académique.',
            'status' => ReservationStatus::Pending,
            'admin_note' => null,
            'reviewed_by' => null,
            'reviewed_at' => null,
            'canceled_at' => null,
        ];
    }

    public function approved(?User $admin = null): static
    {
        return $this->state(fn (): array => [
            'status' => ReservationStatus::Approved,
            'reviewed_by' => $admin?->id,
            'reviewed_at' => now(),
            'admin_note' => 'Demande validée par le service des plannings.',
        ]);
    }

    public function rejected(?User $admin = null): static
    {
        return $this->state(fn (): array => [
            'status' => ReservationStatus::Rejected,
            'reviewed_by' => $admin?->id,
            'reviewed_at' => now(),
            'admin_note' => 'Maintenance programmée sur ce créneau.',
        ]);
    }

    public function canceled(): static
    {
        return $this->state(fn (): array => [
            'status' => ReservationStatus::Canceled,
            'canceled_at' => now(),
        ]);
    }
}
