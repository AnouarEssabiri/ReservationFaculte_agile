<?php

namespace Tests\Feature;

use App\Enums\ReservationStatus;
use App\Enums\RoomType;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PlanningAndPdfExportTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_access_planning_or_pdf_export(): void
    {
        $this->get(route('planning.index'))->assertRedirect(route('login'));
        $this->get(route('planning.export-pdf'))->assertRedirect(route('login'));
    }

    public function test_teacher_can_view_planning_in_day_week_and_month_views(): void
    {
        $teacher = User::factory()->create();
        $otherTeacher = User::factory()->create();

        $room = Room::factory()->create([
            'name' => 'Salle Info A1',
            'code' => 'INF-A1',
            'type' => RoomType::Laboratory,
            'building' => 'Bâtiment Informatique',
            'equipment' => ['Vidéoprojecteur', '30 PC'],
            'is_active' => true,
        ]);

        $date = today()->addDay()->format('Y-m-d');

        Reservation::factory()->approved()->create([
            'user_id' => $otherTeacher->id,
            'room_id' => $room->id,
            'reservation_date' => $date,
            'start_time' => '09:00',
            'end_time' => '11:00',
            'reason' => 'Confidentiel autre enseignant',
        ]);

        Reservation::factory()->create([
            'user_id' => $teacher->id,
            'room_id' => $room->id,
            'reservation_date' => $date,
            'start_time' => '14:00',
            'end_time' => '16:00',
            'reason' => 'TP Génie Logiciel',
            'status' => ReservationStatus::Pending,
        ]);

        // Day view
        $this->actingAs($teacher)
            ->get(route('planning.index', ['view' => 'day', 'date' => $date]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Planning/Index')
                ->where('view', 'day')
                ->where('stats.total', 2)
                ->where('stats.approved', 1)
                ->where('stats.pending', 1)
                ->has('reservations', 2)
                ->where('reservations.0.reason', 'Créneau réservé')
                ->where('reservations.1.reason', 'TP Génie Logiciel')
            );

        // Week view with room filter
        $this->actingAs($teacher)
            ->get(route('planning.index', ['view' => 'week', 'date' => $date, 'room_id' => $room->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Planning/Index')
                ->where('view', 'week')
                ->has('reservations', 2)
            );

        // Month view with status filter
        $this->actingAs($teacher)
            ->get(route('planning.index', ['view' => 'month', 'date' => $date, 'status' => ReservationStatus::Approved->value]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Planning/Index')
                ->where('view', 'month')
                ->has('reservations', 1)
            );
    }

    public function test_admin_can_view_all_reservation_details_in_planning(): void
    {
        $admin = User::factory()->admin()->create();
        $teacher = User::factory()->create();
        $room = Room::factory()->create(['is_active' => true]);
        $date = today()->addDay()->format('Y-m-d');

        Reservation::factory()->rejected()->create([
            'user_id' => $teacher->id,
            'room_id' => $room->id,
            'reservation_date' => $date,
            'start_time' => '10:00',
            'end_time' => '12:00',
            'reason' => 'Séminaire Recherche',
        ]);

        $this->actingAs($admin)
            ->get(route('planning.index', ['view' => 'day', 'date' => $date]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Planning/Index')
                ->has('reservations', 1)
                ->where('reservations.0.reason', 'Séminaire Recherche')
                ->where('reservations.0.can_view_detail', true)
            );
    }

    public function test_authenticated_user_can_export_planning_as_valid_pdf(): void
    {
        $admin = User::factory()->admin()->create();
        $teacher = User::factory()->create();
        $room = Room::factory()->create([
            'name' => 'Amphithéâtre Ibn Sina',
            'code' => 'AMP-01',
            'building' => 'Bloc A',
            'is_active' => true,
        ]);

        $date = today()->addDay()->format('Y-m-d');

        Reservation::factory()->approved()->create([
            'user_id' => $teacher->id,
            'room_id' => $room->id,
            'reservation_date' => $date,
            'start_time' => '08:30',
            'end_time' => '10:30',
            'reason' => 'Cours Algorithmes Avancés',
        ]);

        $response = $this->actingAs($admin)
            ->get(route('planning.export-pdf', [
                'view' => 'week',
                'date' => $date,
                'room_id' => $room->id,
            ]));

        $response->assertOk();
        $response->assertHeader('content-type', 'application/pdf');
        $this->assertStringStartsWith('%PDF-', $response->getContent());
    }

    public function test_spaces_can_be_filtered_by_equipment(): void
    {
        $teacher = User::factory()->create();

        Room::factory()->create([
            'name' => 'Labo Réseau',
            'equipment' => ['Vidéoprojecteur', 'Switch Cisco'],
            'is_active' => true,
        ]);

        Room::factory()->create([
            'name' => 'Salle TD 1',
            'equipment' => ['Tableau blanc'],
            'is_active' => true,
        ]);

        $this->actingAs($teacher)
            ->get(route('spaces.index', ['equipment' => 'Switch Cisco']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Spaces/Index')
                ->has('spaces', 1)
                ->where('spaces.0.name', 'Labo Réseau')
            );
    }

    public function test_admin_can_safely_delete_room_without_active_reservations_and_is_blocked_otherwise(): void
    {
        $admin = User::factory()->admin()->create();
        $teacher = User::factory()->create();

        $busyRoom = Room::factory()->create(['name' => 'Salle Occupée', 'is_active' => true]);
        $freeRoom = Room::factory()->create(['name' => 'Salle Libre', 'is_active' => true]);

        Reservation::factory()->approved()->create([
            'user_id' => $teacher->id,
            'room_id' => $busyRoom->id,
            'reservation_date' => today()->addDays(2)->format('Y-m-d'),
            'start_time' => '09:00',
            'end_time' => '11:00',
        ]);

        // Busy room cannot be deleted
        $this->actingAs($admin)
            ->delete(route('admin.spaces.destroy', $busyRoom))
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertDatabaseHas('rooms', ['id' => $busyRoom->id]);

        // Free room can be deleted safely
        $this->actingAs($admin)
            ->delete(route('admin.spaces.destroy', $freeRoom))
            ->assertRedirect(route('admin.spaces.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('rooms', ['id' => $freeRoom->id]);
    }
}
