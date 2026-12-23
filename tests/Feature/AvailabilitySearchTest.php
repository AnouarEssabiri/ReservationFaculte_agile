<?php

namespace Tests\Feature;

use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AvailabilitySearchTest extends TestCase
{
    use RefreshDatabase;

    public function test_filters_active_rooms_and_active_laboratories_separately(): void
    {
        $user = User::factory()->create();
        $activeRoom = Room::factory()->room()->create(['name' => 'Salle Alpha', 'building' => 'Pavillon A', 'capacity' => 50]);
        $activeLab = Room::factory()->laboratory()->create(['name' => 'Labo Robotique', 'building' => 'Bloc Sciences', 'capacity' => 24]);
        Room::factory()->room()->inactive()->create(['name' => 'Salle Fermée']);
        Room::factory()->laboratory()->inactive()->create(['name' => 'Labo Fermé']);

        $this->actingAs($user)
            ->get(route('spaces.index', ['type' => 'room']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Spaces/Index')
                ->has('spaces', 1)
                ->where('spaces.0.id', $activeRoom->id)
            );

        $this->actingAs($user)
            ->get(route('spaces.index', ['type' => 'laboratory']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Spaces/Index')
                ->has('spaces', 1)
                ->where('spaces.0.id', $activeLab->id)
            );
    }

    public function test_filters_by_building_capacity_and_keyword_search(): void
    {
        $user = User::factory()->create();
        $matching = Room::factory()->room()->create([
            'name' => 'Amphithéâtre Descartes',
            'building' => 'Pavillon Central',
            'capacity' => 180,
            'description' => 'Équipé pour conférences scientifiques.',
        ]);
        Room::factory()->room()->create([
            'name' => 'Petite Salle',
            'building' => 'Pavillon Central',
            'capacity' => 20,
            'description' => 'Travaux dirigés.',
        ]);
        Room::factory()->room()->create([
            'name' => 'Amphithéâtre B',
            'building' => 'Pavillon B',
            'capacity' => 200,
            'description' => 'Conférences.',
        ]);

        $this->actingAs($user)
            ->get(route('spaces.index', [
                'building' => 'Pavillon Central',
                'min_capacity' => 100,
                'search' => 'scientifiques',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('spaces', 1)
                ->where('spaces.0.id', $matching->id)
            );
    }

    public function test_availability_respects_blocking_and_non_blocking_statuses_and_adjacent_slots(): void
    {
        $user = User::factory()->create();
        $date = now()->addDays(2)->format('Y-m-d');

        $pendingRoom = Room::factory()->room()->create(['name' => 'Salle En Attente']);
        $approvedRoom = Room::factory()->room()->create(['name' => 'Salle Approuvée']);
        $rejectedRoom = Room::factory()->room()->create(['name' => 'Salle Refusée']);
        $canceledRoom = Room::factory()->room()->create(['name' => 'Salle Annulée']);
        $adjacentRoom = Room::factory()->room()->create(['name' => 'Salle Adjacente']);

        Reservation::factory()->create([
            'room_id' => $pendingRoom->id,
            'reservation_date' => $date,
            'start_time' => '09:00',
            'end_time' => '11:00',
        ]);

        Reservation::factory()->approved()->create([
            'room_id' => $approvedRoom->id,
            'reservation_date' => $date,
            'start_time' => '09:30',
            'end_time' => '10:30',
        ]);

        Reservation::factory()->rejected()->create([
            'room_id' => $rejectedRoom->id,
            'reservation_date' => $date,
            'start_time' => '09:00',
            'end_time' => '11:00',
        ]);

        Reservation::factory()->canceled()->create([
            'room_id' => $canceledRoom->id,
            'reservation_date' => $date,
            'start_time' => '09:00',
            'end_time' => '11:00',
        ]);

        Reservation::factory()->approved()->create([
            'room_id' => $adjacentRoom->id,
            'reservation_date' => $date,
            'start_time' => '08:00',
            'end_time' => '09:00',
        ]);

        $this->actingAs($user)
            ->get(route('spaces.index', [
                'reservation_date' => $date,
                'start_time' => '09:00',
                'end_time' => '10:00',
            ]))
            ->assertOk()
            ->assertInertia(function (Assert $page) use ($rejectedRoom, $canceledRoom, $adjacentRoom, $pendingRoom, $approvedRoom): void {
                $page->where('availabilityChecked', true);
                $ids = collect($page->toArray()['props']['spaces'])->pluck('id')->all();

                $this->assertContains($rejectedRoom->id, $ids);
                $this->assertContains($canceledRoom->id, $ids);
                $this->assertContains($adjacentRoom->id, $ids);
                $this->assertNotContains($pendingRoom->id, $ids);
                $this->assertNotContains($approvedRoom->id, $ids);
            });
    }
}
