<?php

namespace Tests\Feature;

use App\Enums\ReservationStatus;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use App\Services\ReservationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class ReservationWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_submit_reservation_and_it_starts_pending(): void
    {
        $user = User::factory()->create();
        $room = Room::factory()->room()->create();
        $date = now()->addDays(3)->format('Y-m-d');

        $response = $this->actingAs($user)->post(route('reservations.store'), [
            'room_id' => $room->id,
            'reservation_date' => $date,
            'start_time' => '09:00',
            'end_time' => '11:00',
            'reason' => 'Séance de travaux dirigés de génie logiciel.',
        ]);

        $reservation = Reservation::query()->firstOrFail();
        $response->assertRedirect(route('reservations.show', $reservation));

        $this->assertSame(ReservationStatus::Pending, $reservation->status);
        $this->assertSame($user->id, $reservation->user_id);
        $this->assertSame($room->id, $reservation->room_id);
    }

    public function test_invalid_time_intervals_and_past_dates_are_rejected(): void
    {
        $user = User::factory()->create();
        $room = Room::factory()->room()->create();
        $date = now()->addDays(2)->format('Y-m-d');

        $this->actingAs($user)
            ->post(route('reservations.store'), [
                'room_id' => $room->id,
                'reservation_date' => $date,
                'start_time' => '11:00',
                'end_time' => '10:00',
                'reason' => 'Horaire inversé invalide.',
            ])
            ->assertSessionHasErrors('end_time');

        $this->actingAs($user)
            ->post(route('reservations.store'), [
                'room_id' => $room->id,
                'reservation_date' => $date,
                'start_time' => '10:00',
                'end_time' => '10:00',
                'reason' => 'Durée nulle invalide.',
            ])
            ->assertSessionHasErrors('end_time');

        $this->actingAs($user)
            ->post(route('reservations.store'), [
                'room_id' => $room->id,
                'reservation_date' => now()->subDay()->format('Y-m-d'),
                'start_time' => '09:00',
                'end_time' => '10:00',
                'reason' => 'Date dans le passé.',
            ])
            ->assertSessionHasErrors('reservation_date');
    }

    public function test_overlapping_reservations_are_rejected_for_pending_and_approved_slots(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $room = Room::factory()->laboratory()->create();
        $date = now()->addDays(4)->format('Y-m-d');

        Reservation::factory()->create([
            'user_id' => $userA->id,
            'room_id' => $room->id,
            'reservation_date' => $date,
            'start_time' => '09:00',
            'end_time' => '11:00',
            'status' => ReservationStatus::Pending,
        ]);

        $this->actingAs($userB)
            ->post(route('reservations.store'), [
                'room_id' => $room->id,
                'reservation_date' => $date,
                'start_time' => '10:00',
                'end_time' => '12:00',
                'reason' => 'Chevauchement avec réservation en attente.',
            ])
            ->assertSessionHasErrors('start_time');

        Reservation::query()->update(['status' => ReservationStatus::Approved->value]);

        $this->actingAs($userB)
            ->post(route('reservations.store'), [
                'room_id' => $room->id,
                'reservation_date' => $date,
                'start_time' => '08:30',
                'end_time' => '09:30',
                'reason' => 'Chevauchement avec réservation approuvée.',
            ])
            ->assertSessionHasErrors('start_time');
    }

    public function test_adjacent_reservation_intervals_are_allowed(): void
    {
        $user = User::factory()->create();
        $room = Room::factory()->room()->create();
        $date = now()->addDays(5)->format('Y-m-d');

        $this->actingAs($user)
            ->post(route('reservations.store'), [
                'room_id' => $room->id,
                'reservation_date' => $date,
                'start_time' => '09:00',
                'end_time' => '10:00',
                'reason' => 'Premier créneau 09h-10h.',
            ])
            ->assertRedirect();

        $this->actingAs($user)
            ->post(route('reservations.store'), [
                'room_id' => $room->id,
                'reservation_date' => $date,
                'start_time' => '10:00',
                'end_time' => '11:00',
                'reason' => 'Créneau adjacent 10h-11h.',
            ])
            ->assertRedirect();

        $this->assertDatabaseCount('reservations', 2);
    }

    public function test_rejected_and_canceled_reservations_release_slot_for_booking(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $admin = User::factory()->admin()->create();
        $room = Room::factory()->room()->create();
        $date = now()->addDays(6)->format('Y-m-d');

        $first = Reservation::factory()->create([
            'user_id' => $userA->id,
            'room_id' => $room->id,
            'reservation_date' => $date,
            'start_time' => '14:00',
            'end_time' => '16:00',
            'status' => ReservationStatus::Pending,
        ]);

        // Admin rejects -> slot becomes free
        $this->actingAs($admin)
            ->patch(route('admin.reservations.reject', $first), [
                'admin_note' => 'Salle réservée pour un examen.',
            ])
            ->assertRedirect();

        $this->assertSame(ReservationStatus::Rejected, $first->fresh()->status);

        // User B books the freed slot
        $this->actingAs($userB)
            ->post(route('reservations.store'), [
                'room_id' => $room->id,
                'reservation_date' => $date,
                'start_time' => '14:00',
                'end_time' => '16:00',
                'reason' => 'Nouvelle demande après refus.',
            ])
            ->assertRedirect();

        $second = Reservation::query()->where('user_id', $userB->id)->firstOrFail();

        // User B cancels -> slot becomes free again
        $this->actingAs($userB)
            ->patch(route('reservations.cancel', $second))
            ->assertRedirect();

        $this->assertSame(ReservationStatus::Canceled, $second->fresh()->status);

        // User A can book again
        $this->actingAs($userA)
            ->post(route('reservations.store'), [
                'room_id' => $room->id,
                'reservation_date' => $date,
                'start_time' => '14:00',
                'end_time' => '16:00',
                'reason' => 'Réservation après annulation.',
            ])
            ->assertRedirect();

        $this->assertDatabaseCount('reservations', 3);
    }

    public function test_admin_can_approve_and_rechecks_conflicts_on_approval(): void
    {
        $admin = User::factory()->admin()->create();
        $room = Room::factory()->laboratory()->create();
        $date = now()->addDays(7)->format('Y-m-d');

        $reservation = Reservation::factory()->create([
            'room_id' => $room->id,
            'reservation_date' => $date,
            'start_time' => '09:00',
            'end_time' => '11:00',
            'status' => ReservationStatus::Pending,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.reservations.approve', $reservation), [
                'admin_note' => 'Clé à récupérer au secrétariat.',
            ])
            ->assertRedirect();

        $reservation->refresh();
        $this->assertSame(ReservationStatus::Approved, $reservation->status);
        $this->assertSame('Clé à récupérer au secrétariat.', $reservation->admin_note);
        $this->assertSame($admin->id, $reservation->reviewed_by);

        // Simulate a rejected reservation trying to be approved while another approved reservation now holds the slot
        $conflictingRejected = Reservation::factory()->rejected($admin)->create([
            'room_id' => $room->id,
            'reservation_date' => $date,
            'start_time' => '10:00',
            'end_time' => '12:00',
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.reservations.approve', $conflictingRejected))
            ->assertSessionHasErrors('status');

        $this->assertSame(ReservationStatus::Rejected, $conflictingRejected->fresh()->status);
    }

    public function test_reservation_ownership_isolation(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $reservation = Reservation::factory()->create(['user_id' => $owner->id]);

        $this->actingAs($intruder)
            ->get(route('reservations.show', $reservation))
            ->assertForbidden();

        $this->actingAs($intruder)
            ->patch(route('reservations.cancel', $reservation))
            ->assertForbidden();
    }

    public function test_concurrent_booking_protection_prevents_double_booking(): void
    {
        $service = app(ReservationService::class);
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $room = Room::factory()->room()->create();
        $date = now()->addDays(8)->format('Y-m-d');

        $first = $service->createReservation($userA, $room, $date, '15:00', '17:00', 'Première demande concurrente.');
        $this->assertSame(ReservationStatus::Pending, $first->status);

        $caught = false;
        try {
            $service->createReservation($userB, $room, $date, '15:30', '16:30', 'Seconde demande concurrente.');
        } catch (ValidationException $e) {
            $caught = true;
            $this->assertArrayHasKey('start_time', $e->errors());
        }

        $this->assertTrue($caught, 'La seconde réservation concurrente aurait dû être rejetée.');
        $this->assertDatabaseCount('reservations', 1);
    }
}
