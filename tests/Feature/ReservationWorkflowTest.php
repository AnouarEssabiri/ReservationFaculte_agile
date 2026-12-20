<?php

namespace Tests\Feature;

use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReservationWorkflowTest extends TestCase
{
    use RefreshDatabase;

    private function slot(): array
    {
        return ['date' => now()->addDays(2)->format('Y-m-d'), 'start_time' => '09:00', 'end_time' => '10:00', 'purpose' => 'Cours de démonstration'];
    }

    public function test_guests_and_regular_users_cannot_use_administration(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));
        $this->get(route('admin.rooms.index'))->assertRedirect(route('login'));
        $user = User::factory()->create();
        $this->actingAs($user)->get(route('admin.rooms.index'))->assertForbidden();
        $this->actingAs($user)->get(route('admin.reservations.index'))->assertForbidden();
        $this->actingAs($user)->post(route('admin.rooms.store'), Room::factory()->make()->toArray())->assertForbidden();
    }

    public function test_administrator_manages_rooms_and_deactivation_preserves_history(): void
    {
        $admin = User::factory()->create(['role' => 'administrator']);
        $room = Room::factory()->create();
        Reservation::factory()->create(['room_id' => $room->id]);
        $this->actingAs($admin)->post(route('admin.rooms.store'), [
            'code' => 'ABC-123', 'name' => 'Nouvelle salle', 'type' => 'salle', 'building' => 'A', 'capacity' => 20,
        ])->assertRedirect();
        $created = Room::where('code', 'ABC-123')->firstOrFail();
        $this->actingAs($admin)->put(route('admin.rooms.update', $created), [
            'code' => 'ABC-123', 'name' => 'Salle modifiée', 'type' => 'laboratoire', 'building' => 'B', 'capacity' => 21,
        ])->assertRedirect();
        $this->assertSame('Salle modifiée', $created->fresh()->name);
        $this->actingAs($admin)->post(route('admin.rooms.store'), [
            'code' => 'ABC-123', 'name' => 'Doublon', 'type' => 'salle', 'building' => 'A', 'capacity' => 0,
        ])->assertSessionHasErrors(['code', 'capacity']);
        $this->actingAs($admin)->patch(route('admin.rooms.deactivate', $room))->assertRedirect();
        $this->assertDatabaseHas('rooms', ['id' => $room->id, 'is_active' => 0]);
        $this->assertDatabaseCount('reservations', 1);
        $this->actingAs($admin)->post(route('reservations.store', $room), $this->slot())->assertSessionHasErrors('room');
    }

    public function test_availability_observes_statuses_and_adjacent_boundaries(): void
    {
        $user = User::factory()->create();
        $room = Room::factory()->create();
        $other = Room::factory()->create();
        $date = $this->slot()['date'];
        $this->actingAs($user)->get(route('availability.index', ['date' => $date, 'start_time' => '09:00', 'end_time' => '10:00']))
            ->assertInertia(fn (Assert $page) => $page->has('rooms', 2));
        $reservation = Reservation::factory()->create(['room_id' => $room->id, 'date' => $date]);
        foreach (['pending', 'approved'] as $status) {
            $reservation->update(['status' => $status]);
            $this->actingAs($user)->get(route('availability.index', ['date' => $date, 'start_time' => '09:30', 'end_time' => '10:30']))
                ->assertInertia(fn (Assert $page) => $page->has('rooms', 1)->where('rooms.0.id', $other->id));
        }
        foreach (['rejected', 'canceled'] as $status) {
            $reservation->update(['status' => $status]);
            $this->actingAs($user)->get(route('availability.index', ['date' => $date, 'start_time' => '09:30', 'end_time' => '10:30']))
                ->assertInertia(fn (Assert $page) => $page->has('rooms', 2));
        }
        $reservation->update(['status' => 'approved']);
        $this->actingAs($user)->get(route('availability.index', ['date' => $date, 'start_time' => '10:00', 'end_time' => '11:00']))
            ->assertInertia(fn (Assert $page) => $page->has('rooms', 2));
    }

    public function test_booking_conflicts_ownership_and_cancellation(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $room = Room::factory()->create();
        $otherRoom = Room::factory()->create();
        $this->actingAs($user)->post(route('reservations.store', $room), $this->slot())->assertRedirect();
        $reservation = Reservation::firstOrFail();
        $this->assertSame($user->id, $reservation->user_id);
        $this->assertSame('pending', $reservation->status);
        $this->actingAs($otherUser)->get(route('reservations.show', $reservation))->assertForbidden();
        $this->actingAs($otherUser)->patch(route('reservations.cancel', $reservation))->assertForbidden();
        $overlap = array_replace($this->slot(), ['start_time' => '09:30', 'end_time' => '10:30']);
        $this->actingAs($otherUser)->post(route('reservations.store', $room), $overlap)->assertSessionHasErrors('slot');
        $this->actingAs($otherUser)->post(route('reservations.store', $otherRoom), $overlap)->assertRedirect();
        $this->actingAs($otherUser)->post(route('reservations.store', $room), array_replace($this->slot(), ['start_time' => '10:00', 'end_time' => '11:00']))->assertRedirect();
        $this->actingAs($user)->patch(route('reservations.cancel', $reservation))->assertRedirect();
        $this->actingAs($otherUser)->post(route('reservations.store', $room), $this->slot())->assertRedirect();
        $this->assertDatabaseCount('reservations', 4);
    }

    public function test_validation_and_admin_decisions(): void
    {
        $user = User::factory()->create();
        $admin = User::factory()->create(['role' => 'administrator']);
        $room = Room::factory()->create();
        $this->actingAs($user)->post(route('reservations.store', $room), array_replace($this->slot(), ['date' => now()->subDay()->format('Y-m-d'), 'end_time' => '08:00']))->assertSessionHasErrors(['date', 'end_time']);
        $this->actingAs($user)->post(route('reservations.store', $room), $this->slot())->assertRedirect();
        $reservation = Reservation::firstOrFail();
        $this->actingAs($user)->patch(route('admin.reservations.approve', $reservation))->assertForbidden();
        $this->actingAs($admin)->patch(route('admin.reservations.approve', $reservation))->assertRedirect();
        $this->assertSame('approved', $reservation->fresh()->status);
        $this->actingAs($admin)->patch(route('admin.reservations.reject', $reservation))->assertSessionHasErrors('status');
        $second = Reservation::factory()->create(['room_id' => $room->id, 'date' => $this->slot()['date'], 'start_time' => '09:30:00', 'end_time' => '10:30:00']);
        $this->actingAs($admin)->patch(route('admin.reservations.approve', $second))->assertSessionHasErrors('status');
        $second->update(['status' => 'canceled']);
        $this->actingAs($admin)->patch(route('admin.reservations.approve', $second))->assertSessionHasErrors('status');
        $third = Reservation::factory()->create(['room_id' => $room->id, 'date' => $this->slot()['date'], 'start_time' => '11:00:00', 'end_time' => '12:00:00']);
        $this->actingAs($admin)->patch(route('admin.reservations.reject', $third), ['admin_note' => 'Indisponible'])->assertRedirect();
        $this->assertDatabaseHas('reservations', ['id' => $third->id, 'status' => 'rejected', 'admin_note' => 'Indisponible']);
    }

    public function test_each_status_has_the_expected_booking_effect(): void
    {
        $user = User::factory()->create();
        foreach (['pending', 'approved', 'rejected', 'canceled'] as $status) {
            $room = Room::factory()->create();
            Reservation::factory()->create(['room_id' => $room->id, 'date' => $this->slot()['date'], 'status' => $status]);
            $response = $this->actingAs($user)->post(route('reservations.store', $room), array_replace($this->slot(), ['start_time' => '09:30', 'end_time' => '10:30']));
            in_array($status, ['pending', 'approved']) ? $response->assertSessionHasErrors('slot') : $response->assertRedirect();
        }
    }

    public function test_dashboard_counts_use_reservations_and_active_spaces(): void
    {
        $user = User::factory()->create();
        $admin = User::factory()->create(['role' => 'administrator']);
        $room = Room::factory()->create();
        Room::factory()->create(['is_active' => false]);
        Reservation::factory()->create(['user_id' => $user->id, 'room_id' => $room->id]);
        $this->actingAs($user)->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page->where('counts.pending', 1)->where('counts.activeRooms', null));
        $this->actingAs($admin)->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page->where('counts.pending', 1)->where('counts.activeRooms', 1));
    }
}
