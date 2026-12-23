<?php

namespace Tests\Feature;

use App\Enums\RoomType;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoomManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_room_and_laboratory(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('admin.spaces.store'), [
                'name' => 'Salle Conférence D10',
                'code' => 'sal-d10',
                'type' => RoomType::Room->value,
                'building' => 'Pavillon D',
                'floor' => '1er étage',
                'location' => 'Aile Est',
                'capacity' => 85,
                'description' => 'Salle équipée pour conférences.',
                'equipment' => ['Vidéoprojecteur', 'Micro sans fil'],
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('rooms', [
            'code' => 'SAL-D10',
            'type' => 'room',
            'building' => 'Pavillon D',
            'capacity' => 85,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->post(route('admin.spaces.store'), [
                'name' => 'Laboratoire IA & Data',
                'code' => 'LAB-IA-01',
                'type' => RoomType::Laboratory->value,
                'building' => 'Bâtiment Informatique',
                'capacity' => 28,
                'equipment' => ['Stations GPU', 'Tableau interactif'],
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('rooms', [
            'code' => 'LAB-IA-01',
            'type' => 'laboratory',
            'capacity' => 28,
        ]);
    }

    public function test_admin_can_edit_and_toggle_space_status(): void
    {
        $admin = User::factory()->admin()->create();
        $room = Room::factory()->room()->create([
            'name' => 'Salle Ancienne',
            'capacity' => 30,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->put(route('admin.spaces.update', $room), [
                'name' => 'Salle Rénovée',
                'code' => $room->code,
                'type' => RoomType::Room->value,
                'building' => 'Pavillon B',
                'floor' => '2e étage',
                'location' => 'Aile Nord',
                'capacity' => 55,
                'description' => 'Salle entièrement rénovée.',
                'equipment' => ['Écran 4K'],
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.spaces.show', $room));

        $room->refresh();
        $this->assertSame('Salle Rénovée', $room->name);
        $this->assertSame(55, $room->capacity);

        $this->actingAs($admin)
            ->patch(route('admin.spaces.toggle-status', $room))
            ->assertRedirect();

        $this->assertFalse($room->fresh()->is_active);

        $this->actingAs($admin)
            ->patch(route('admin.spaces.toggle-status', $room))
            ->assertRedirect();

        $this->assertTrue($room->fresh()->is_active);
    }

    public function test_inactive_space_cannot_be_viewed_or_reserved_by_ordinary_user(): void
    {
        $user = User::factory()->create();
        $inactiveRoom = Room::factory()->inactive()->create();

        $this->actingAs($user)
            ->get(route('spaces.show', $inactiveRoom))
            ->assertForbidden();

        $this->actingAs($user)
            ->post(route('reservations.store'), [
                'room_id' => $inactiveRoom->id,
                'reservation_date' => now()->addDay()->format('Y-m-d'),
                'start_time' => '09:00',
                'end_time' => '11:00',
                'reason' => 'Tentative sur une salle désactivée.',
            ])
            ->assertSessionHasErrors('room_id');
    }
}
