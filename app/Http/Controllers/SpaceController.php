<?php

namespace App\Http\Controllers;

use App\Enums\ReservationStatus;
use App\Enums\RoomType;
use App\Models\Reservation;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SpaceController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
            'type' => ['nullable', Rule::in(RoomType::values())],
            'building' => ['nullable', 'string', 'max:120'],
            'equipment' => ['nullable', 'string', 'max:120'],
            'min_capacity' => ['nullable', 'integer', 'min:1', 'max:2000'],
            'reservation_date' => ['nullable', 'date_format:Y-m-d'],
            'start_time' => ['nullable', 'date_format:H:i'],
            'end_time' => ['nullable', 'date_format:H:i'],
        ]);

        $date = $validated['reservation_date'] ?? null;
        $startTime = $validated['start_time'] ?? null;
        $endTime = $validated['end_time'] ?? null;

        $timeRangeError = null;
        $hasSlotFilter = $date && $startTime && $endTime;

        if ($hasSlotFilter && $startTime >= $endTime) {
            $timeRangeError = 'L\'heure de fin doit être strictement postérieure à l\'heure de début.';
            $hasSlotFilter = false;
        }

        $query = Room::query()
            ->active()
            ->when($validated['type'] ?? null, fn ($q, string $type) => $q->ofType($type))
            ->when($validated['building'] ?? null, fn ($q, string $building) => $q->where('building', $building))
            ->when($validated['equipment'] ?? null, fn ($q, string $equipment) => $q->whereJsonContains('equipment', $equipment))
            ->when($validated['min_capacity'] ?? null, fn ($q, int $cap) => $q->where('capacity', '>=', $cap))
            ->when($validated['search'] ?? null, function ($q, string $search): void {
                $term = '%'.trim($search).'%';
                $q->where(function ($sub) use ($term): void {
                    $sub->where('name', 'like', $term)
                        ->orWhere('code', 'like', $term)
                        ->orWhere('description', 'like', $term)
                        ->orWhere('building', 'like', $term)
                        ->orWhere('location', 'like', $term);
                });
            })
            ->when($hasSlotFilter, fn ($q) => $q->availableDuring($date, $startTime, $endTime))
            ->orderBy('building')
            ->orderBy('name');

        $spaces = $query->get()->map(fn (Room $room): array => [
            'id' => $room->id,
            'name' => $room->name,
            'code' => $room->code,
            'type' => $room->type->value,
            'type_label' => $room->type->label(),
            'building' => $room->building,
            'floor' => $room->floor,
            'location' => $room->location,
            'capacity' => $room->capacity,
            'description' => $room->description,
            'equipment' => $room->equipment ?? [],
            'is_active' => $room->is_active,
        ]);

        $buildings = Room::query()
            ->active()
            ->select('building')
            ->distinct()
            ->orderBy('building')
            ->pluck('building')
            ->values();

        $availableEquipment = Room::query()
            ->active()
            ->pluck('equipment')
            ->flatten()
            ->filter(fn ($item) => is_string($item) && trim($item) !== '')
            ->unique()
            ->sort()
            ->values();

        return Inertia::render('Spaces/Index', [
            'spaces' => $spaces,
            'buildings' => $buildings,
            'availableEquipment' => $availableEquipment,
            'filters' => [
                'search' => $validated['search'] ?? '',
                'type' => $validated['type'] ?? '',
                'building' => $validated['building'] ?? '',
                'equipment' => $validated['equipment'] ?? '',
                'min_capacity' => isset($validated['min_capacity']) ? (string) $validated['min_capacity'] : '',
                'reservation_date' => $date ?? '',
                'start_time' => $startTime ?? '',
                'end_time' => $endTime ?? '',
            ],
            'availabilityChecked' => $hasSlotFilter,
            'timeRangeError' => $timeRangeError,
            'today' => today()->format('Y-m-d'),
        ]);
    }

    public function show(Request $request, Room $room): Response
    {
        $this->authorize('view', $room);

        $selectedDate = $request->query('date', today()->format('Y-m-d'));
        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $selectedDate)) {
            $selectedDate = today()->format('Y-m-d');
        }

        $occupiedSlots = Reservation::query()
            ->where('room_id', $room->id)
            ->whereDate('reservation_date', $selectedDate)
            ->whereIn('status', ReservationStatus::blockingValues())
            ->orderBy('start_time')
            ->get()
            ->map(fn (Reservation $reservation): array => [
                'id' => $reservation->id,
                'start_time' => $reservation->start_time,
                'end_time' => $reservation->end_time,
                'status' => $reservation->status->value,
                'status_label' => $reservation->status->label(),
            ]);

        return Inertia::render('Spaces/Show', [
            'space' => [
                'id' => $room->id,
                'name' => $room->name,
                'code' => $room->code,
                'type' => $room->type->value,
                'type_label' => $room->type->label(),
                'building' => $room->building,
                'floor' => $room->floor,
                'location' => $room->location,
                'capacity' => $room->capacity,
                'description' => $room->description,
                'equipment' => $room->equipment ?? [],
                'is_active' => $room->is_active,
            ],
            'selectedDate' => $selectedDate,
            'prefillStart' => $request->query('start_time', '09:00'),
            'prefillEnd' => $request->query('end_time', '11:00'),
            'occupiedSlots' => $occupiedSlots,
            'today' => today()->format('Y-m-d'),
        ]);
    }
}
