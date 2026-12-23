<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ReservationStatus;
use App\Enums\RoomType;
use App\Http\Controllers\Controller;
use App\Http\Requests\ReviewReservationRequest;
use App\Models\Reservation;
use App\Services\ReservationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ReservationController extends Controller
{
    public function __construct(
        private readonly ReservationService $reservationService
    ) {}

    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
            'status' => ['nullable', Rule::in(ReservationStatus::values())],
            'type' => ['nullable', Rule::in(RoomType::values())],
            'date' => ['nullable', 'date_format:Y-m-d'],
        ]);

        $reservations = Reservation::query()
            ->with(['user', 'room', 'reviewer'])
            ->when($validated['status'] ?? null, fn ($q, string $status) => $q->where('status', $status))
            ->when($validated['date'] ?? null, fn ($q, string $date) => $q->whereDate('reservation_date', $date))
            ->when($validated['type'] ?? null, function ($q, string $type): void {
                $q->whereHas('room', fn ($sub) => $sub->where('type', $type));
            })
            ->when($validated['search'] ?? null, function ($q, string $search): void {
                $term = '%'.trim($search).'%';
                $q->where(function ($sub) use ($term): void {
                    $sub->where('reason', 'like', $term)
                        ->orWhereHas('user', fn ($u) => $u->where('name', 'like', $term)->orWhere('email', 'like', $term))
                        ->orWhereHas('room', fn ($r) => $r->where('name', 'like', $term)->orWhere('code', 'like', $term)->orWhere('building', 'like', $term));
                });
            })
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('reservation_date')
            ->orderByDesc('start_time')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Reservation $reservation): array => [
                'id' => $reservation->id,
                'reservation_date' => $reservation->reservation_date->format('Y-m-d'),
                'start_time' => $reservation->start_time,
                'end_time' => $reservation->end_time,
                'reason' => $reservation->reason,
                'status' => $reservation->status->value,
                'status_label' => $reservation->status->label(),
                'admin_note' => $reservation->admin_note,
                'created_at' => $reservation->created_at?->format('d/m/Y H:i'),
                'reviewed_at' => $reservation->reviewed_at?->format('d/m/Y H:i'),
                'reviewer_name' => $reservation->reviewer?->name,
                'user' => [
                    'id' => $reservation->user->id,
                    'name' => $reservation->user->name,
                    'email' => $reservation->user->email,
                    'department' => $reservation->user->department,
                ],
                'room' => [
                    'id' => $reservation->room->id,
                    'name' => $reservation->room->name,
                    'code' => $reservation->room->code,
                    'type' => $reservation->room->type->value,
                    'type_label' => $reservation->room->type->label(),
                    'building' => $reservation->room->building,
                ],
            ]);

        return Inertia::render('Admin/Reservations/Index', [
            'reservations' => $reservations,
            'filters' => [
                'search' => $validated['search'] ?? '',
                'status' => $validated['status'] ?? '',
                'type' => $validated['type'] ?? '',
                'date' => $validated['date'] ?? '',
            ],
        ]);
    }

    public function show(Reservation $reservation): Response
    {
        $reservation->load(['user', 'room', 'reviewer']);

        $sameDaySlots = Reservation::query()
            ->with('user')
            ->where('room_id', $reservation->room_id)
            ->whereDate('reservation_date', $reservation->reservation_date->format('Y-m-d'))
            ->where('id', '!=', $reservation->id)
            ->orderBy('start_time')
            ->get()
            ->map(fn (Reservation $other): array => [
                'id' => $other->id,
                'start_time' => $other->start_time,
                'end_time' => $other->end_time,
                'status' => $other->status->value,
                'status_label' => $other->status->label(),
                'user_name' => $other->user->name,
            ]);

        return Inertia::render('Admin/Reservations/Show', [
            'reservation' => [
                'id' => $reservation->id,
                'reservation_date' => $reservation->reservation_date->format('Y-m-d'),
                'start_time' => $reservation->start_time,
                'end_time' => $reservation->end_time,
                'reason' => $reservation->reason,
                'status' => $reservation->status->value,
                'status_label' => $reservation->status->label(),
                'admin_note' => $reservation->admin_note,
                'created_at' => $reservation->created_at?->format('d/m/Y H:i'),
                'reviewed_at' => $reservation->reviewed_at?->format('d/m/Y H:i'),
                'canceled_at' => $reservation->canceled_at?->format('d/m/Y H:i'),
                'reviewer_name' => $reservation->reviewer?->name,
                'user' => [
                    'id' => $reservation->user->id,
                    'name' => $reservation->user->name,
                    'email' => $reservation->user->email,
                    'department' => $reservation->user->department,
                ],
                'room' => [
                    'id' => $reservation->room->id,
                    'name' => $reservation->room->name,
                    'code' => $reservation->room->code,
                    'type' => $reservation->room->type->value,
                    'type_label' => $reservation->room->type->label(),
                    'building' => $reservation->room->building,
                    'floor' => $reservation->room->floor,
                    'location' => $reservation->room->location,
                    'capacity' => $reservation->room->capacity,
                    'is_active' => $reservation->room->is_active,
                ],
            ],
            'sameDaySlots' => $sameDaySlots,
        ]);
    }

    public function approve(ReviewReservationRequest $request, Reservation $reservation): RedirectResponse
    {
        $this->authorize('review', $reservation);

        $this->reservationService->approveReservation(
            reservation: $reservation,
            admin: $request->user(),
            adminNote: $request->validated('admin_note')
        );

        return back()->with('success', 'La demande de réservation a été approuvée avec succès.');
    }

    public function reject(ReviewReservationRequest $request, Reservation $reservation): RedirectResponse
    {
        $this->authorize('review', $reservation);

        $this->reservationService->rejectReservation(
            reservation: $reservation,
            admin: $request->user(),
            adminNote: $request->validated('admin_note')
        );

        return back()->with('success', 'La demande de réservation a été refusée et le créneau a été libéré.');
    }
}
