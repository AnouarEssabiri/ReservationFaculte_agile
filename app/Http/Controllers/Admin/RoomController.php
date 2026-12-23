<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ReservationStatus;
use App\Enums\RoomType;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRoomRequest;
use App\Http\Requests\UpdateRoomRequest;
use App\Models\Reservation;
use App\Models\Room;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RoomController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
            'type' => ['nullable', Rule::in(RoomType::values())],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'building' => ['nullable', 'string', 'max:120'],
        ]);

        $rooms = Room::query()
            ->withCount('reservations')
            ->when($validated['type'] ?? null, fn ($q, string $type) => $q->ofType($type))
            ->when($validated['building'] ?? null, fn ($q, string $building) => $q->where('building', $building))
            ->when($validated['status'] ?? null, fn ($q, string $status) => $q->where('is_active', $status === 'active'))
            ->when($validated['search'] ?? null, function ($q, string $search): void {
                $term = '%'.trim($search).'%';
                $q->where(function ($sub) use ($term): void {
                    $sub->where('name', 'like', $term)
                        ->orWhere('code', 'like', $term)
                        ->orWhere('building', 'like', $term)
                        ->orWhere('description', 'like', $term);
                });
            })
            ->orderBy('building')
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Room $room): array => [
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
                'reservations_count' => $room->reservations_count,
            ]);

        $buildings = Room::query()
            ->select('building')
            ->distinct()
            ->orderBy('building')
            ->pluck('building')
            ->values();

        return Inertia::render('Admin/Spaces/Index', [
            'rooms' => $rooms,
            'buildings' => $buildings,
            'filters' => [
                'search' => $validated['search'] ?? '',
                'type' => $validated['type'] ?? '',
                'status' => $validated['status'] ?? '',
                'building' => $validated['building'] ?? '',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Spaces/Form', [
            'room' => null,
        ]);
    }

    public function store(StoreRoomRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $equipment = collect($validated['equipment'] ?? [])
            ->map(fn (string $item): string => trim($item))
            ->filter(fn (string $item): bool => $item !== '')
            ->values()
            ->all();

        $room = Room::query()->create([
            'name' => trim($validated['name']),
            'code' => strtoupper(trim($validated['code'])),
            'type' => $validated['type'],
            'building' => trim($validated['building']),
            'floor' => isset($validated['floor']) && trim($validated['floor']) !== '' ? trim($validated['floor']) : null,
            'location' => isset($validated['location']) && trim($validated['location']) !== '' ? trim($validated['location']) : null,
            'capacity' => (int) $validated['capacity'],
            'description' => isset($validated['description']) && trim($validated['description']) !== '' ? trim($validated['description']) : null,
            'equipment' => $equipment,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return redirect()
            ->route('admin.spaces.show', $room)
            ->with('success', "L'espace « {$room->name} » a été créé avec succès.");
    }

    public function show(Room $room): Response
    {
        $reservations = Reservation::query()
            ->with(['user', 'reviewer'])
            ->where('room_id', $room->id)
            ->orderByDesc('reservation_date')
            ->orderByDesc('start_time')
            ->paginate(15)
            ->through(fn (Reservation $reservation): array => [
                'id' => $reservation->id,
                'reservation_date' => $reservation->reservation_date->format('Y-m-d'),
                'start_time' => $reservation->start_time,
                'end_time' => $reservation->end_time,
                'reason' => $reservation->reason,
                'status' => $reservation->status->value,
                'status_label' => $reservation->status->label(),
                'admin_note' => $reservation->admin_note,
                'user' => [
                    'id' => $reservation->user->id,
                    'name' => $reservation->user->name,
                    'email' => $reservation->user->email,
                ],
            ]);

        return Inertia::render('Admin/Spaces/Show', [
            'room' => [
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
            'reservations' => $reservations,
        ]);
    }

    public function edit(Room $room): Response
    {
        return Inertia::render('Admin/Spaces/Form', [
            'room' => [
                'id' => $room->id,
                'name' => $room->name,
                'code' => $room->code,
                'type' => $room->type->value,
                'building' => $room->building,
                'floor' => $room->floor ?? '',
                'location' => $room->location ?? '',
                'capacity' => $room->capacity,
                'description' => $room->description ?? '',
                'equipment' => $room->equipment ?? [],
                'is_active' => $room->is_active,
            ],
        ]);
    }

    public function update(UpdateRoomRequest $request, Room $room): RedirectResponse
    {
        $validated = $request->validated();

        $equipment = collect($validated['equipment'] ?? [])
            ->map(fn (string $item): string => trim($item))
            ->filter(fn (string $item): bool => $item !== '')
            ->values()
            ->all();

        $room->update([
            'name' => trim($validated['name']),
            'code' => strtoupper(trim($validated['code'])),
            'type' => $validated['type'],
            'building' => trim($validated['building']),
            'floor' => isset($validated['floor']) && trim($validated['floor']) !== '' ? trim($validated['floor']) : null,
            'location' => isset($validated['location']) && trim($validated['location']) !== '' ? trim($validated['location']) : null,
            'capacity' => (int) $validated['capacity'],
            'description' => isset($validated['description']) && trim($validated['description']) !== '' ? trim($validated['description']) : null,
            'equipment' => $equipment,
            'is_active' => $validated['is_active'] ?? $room->is_active,
        ]);

        return redirect()
            ->route('admin.spaces.show', $room)
            ->with('success', "L'espace « {$room->name} » a été mis à jour.");
    }

    public function toggleStatus(Room $room): RedirectResponse
    {
        $room->update([
            'is_active' => ! $room->is_active,
        ]);

        $message = $room->is_active
            ? "L'espace « {$room->name} » a été activé."
            : "L'espace « {$room->name} » a été désactivé.";

        return back()->with('success', $message);
    }

    public function destroy(Room $room): RedirectResponse
    {
        $hasActiveReservations = $room->reservations()
            ->whereDate('reservation_date', '>=', today()->format('Y-m-d'))
            ->whereIn('status', ReservationStatus::blockingValues())
            ->exists();

        if ($hasActiveReservations) {
            return back()->with(
                'error',
                "Impossible de supprimer « {$room->name} » car des réservations actives ou en attente y sont planifiées. Désactivez l'espace à la place."
            );
        }

        $name = $room->name;
        $room->delete();

        return redirect()
            ->route('admin.spaces.index')
            ->with('success', "L'espace « {$name} » a été supprimé avec succès.");
    }
}
