<?php

namespace App\Http\Controllers;

use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class RoomController extends Controller
{
    private function rules(?Room $room = null): array
    {
        return [
            'code' => ['required', 'string', 'max:40', Rule::unique('rooms', 'code')->ignore($room?->id)],
            'name' => ['required', 'string', 'max:150'],
            'type' => ['required', Rule::in(['salle', 'laboratoire'])],
            'building' => ['required', 'string', 'max:100'],
            'capacity' => ['required', 'integer', 'min:1'],
            'equipment' => ['nullable', 'string', 'max:2000'],
            'description' => ['nullable', 'string', 'max:4000'],
        ];
    }

    public function index(Request $request)
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'type' => ['nullable', Rule::in(['salle', 'laboratoire'])],
            'building' => ['nullable', 'string', 'max:100'],
            'capacity' => ['nullable', 'integer', 'min:1'],
        ]);
        $rooms = Room::query()->where('is_active', true)
            ->when($filters['search'] ?? null, fn($q, $value) => $q->where(fn($q) => $q->where('name', 'like', "%{$value}%")->orWhere('code', 'like', "%{$value}%")))
            ->when($filters['type'] ?? null, fn($q, $value) => $q->where('type', $value))
            ->when($filters['building'] ?? null, fn($q, $value) => $q->where('building', $value))
            ->when($filters['capacity'] ?? null, fn($q, $value) => $q->where('capacity', '>=', $value))
            ->orderBy('name')->get();
        return Inertia::render('Rooms/Index', ['rooms' => $rooms, 'filters' => $filters, 'buildings' => Room::where('is_active', true)->distinct()->orderBy('building')->pluck('building')]);
    }

    public function show(Room $room)
    {
        abort_unless($room->is_active, 404);
        return Inertia::render('Rooms/Show', ['room' => $room]);
    }

    public function adminIndex()
    {
        return Inertia::render('Admin/Rooms', ['rooms' => Room::orderBy('name')->get()]);
    }

    public function create()
    {
        return Inertia::render('Admin/RoomForm', ['room' => null]);
    }

    public function store(Request $request)
    {
        $room = Room::create($request->validate($this->rules()) + ['is_active' => true]);
        return redirect()->route('admin.rooms.edit', $room)->with('success', 'Espace créé.');
    }

    public function edit(Room $room)
    {
        return Inertia::render('Admin/RoomForm', ['room' => $room]);
    }

    public function update(Request $request, Room $room)
    {
        $room->update($request->validate($this->rules($room)));
        return back()->with('success', 'Espace modifié.');
    }

    public function deactivate(Room $room)
    {
        $room->update(['is_active' => false]);
        return back()->with('success', 'Espace désactivé.');
    }
}
