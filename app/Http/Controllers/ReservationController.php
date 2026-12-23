<?php

namespace App\Http\Controllers;

use App\Enums\ReservationStatus;
use App\Http\Requests\StoreReservationRequest;
use App\Models\Reservation;
use App\Models\Room;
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
            'status' => ['nullable', Rule::in(ReservationStatus::values())],
        ]);

        $reservations = Reservation::query()
            ->with(['room', 'reviewer'])
            ->where('user_id', $request->user()->id)
            ->when($validated['status'] ?? null, fn ($q, string $status) => $q->where('status', $status))
            ->orderByDesc('reservation_date')
            ->orderByDesc('start_time')
            ->paginate(12)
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
                'can_cancel' => $reservation->canBeCanceledByUser(),
                'created_at' => $reservation->created_at?->format('d/m/Y H:i'),
                'reviewed_at' => $reservation->reviewed_at?->format('d/m/Y H:i'),
                'room' => [
                    'id' => $reservation->room->id,
                    'name' => $reservation->room->name,
                    'code' => $reservation->room->code,
                    'type' => $reservation->room->type->value,
                    'type_label' => $reservation->room->type->label(),
                    'building' => $reservation->room->building,
                ],
            ]);

        return Inertia::render('Reservations/Index', [
            'reservations' => $reservations,
            'filters' => [
                'status' => $validated['status'] ?? '',
            ],
        ]);
    }

    public function store(StoreReservationRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $room = Room::query()->findOrFail($validated['room_id']);

        $reservation = $this->reservationService->createReservation(
            user: $request->user(),
            room: $room,
            date: $validated['reservation_date'],
            startTime: $validated['start_time'],
            endTime: $validated['end_time'],
            reason: $validated['reason']
        );

        return redirect()
            ->route('reservations.show', $reservation)
            ->with('success', 'Votre demande de réservation a été enregistrée avec le statut « En attente ».');
    }

    public function show(Reservation $reservation): Response
    {
        $this->authorize('view', $reservation);

        $reservation->load(['room', 'user', 'reviewer']);

        return Inertia::render('Reservations/Show', [
            'reservation' => [
                'id' => $reservation->id,
                'reservation_date' => $reservation->reservation_date->format('Y-m-d'),
                'start_time' => $reservation->start_time,
                'end_time' => $reservation->end_time,
                'reason' => $reservation->reason,
                'status' => $reservation->status->value,
                'status_label' => $reservation->status->label(),
                'admin_note' => $reservation->admin_note,
                'can_cancel' => $reservation->canBeCanceledByUser() && request()->user()->id === $reservation->user_id,
                'created_at' => $reservation->created_at?->format('d/m/Y H:i'),
                'reviewed_at' => $reservation->reviewed_at?->format('d/m/Y H:i'),
                'canceled_at' => $reservation->canceled_at?->format('d/m/Y H:i'),
                'reviewer_name' => $reservation->reviewer?->name,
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
                    'equipment' => $reservation->room->equipment ?? [],
                ],
            ],
        ]);
    }

    public function cancel(Reservation $reservation): RedirectResponse
    {
        $this->authorize('cancel', $reservation);

        $this->reservationService->cancelReservation($reservation);

        return back()->with('success', 'Votre réservation a été annulée. Le créneau a été libéré.');
    }
}
