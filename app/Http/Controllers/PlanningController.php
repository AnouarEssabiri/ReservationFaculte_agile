<?php

namespace App\Http\Controllers;

use App\Enums\ReservationStatus;
use App\Enums\RoomType;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PlanningController extends Controller
{
    public function index(Request $request): Response
    {
        $context = $this->buildPlanningContext($request);

        return Inertia::render('Planning/Index', [
            'view' => $context['view'],
            'date' => $context['date']->format('Y-m-d'),
            'periodStart' => $context['periodStart']->format('Y-m-d'),
            'periodEnd' => $context['periodEnd']->format('Y-m-d'),
            'periodLabel' => $context['periodLabel'],
            'prevDate' => $context['prevDate']->format('Y-m-d'),
            'nextDate' => $context['nextDate']->format('Y-m-d'),
            'today' => today()->format('Y-m-d'),
            'reservations' => $context['reservations'],
            'stats' => $context['stats'],
            'rooms' => $context['rooms'],
            'buildings' => $context['buildings'],
            'filters' => $context['filters'],
        ]);
    }

    public function exportPdf(Request $request): HttpResponse
    {
        $context = $this->buildPlanningContext($request);

        $selectedRoom = null;
        if ($context['filters']['room_id'] !== '') {
            $selectedRoom = Room::query()->find((int) $context['filters']['room_id']);
        }

        $pdf = Pdf::loadView('pdf.planning', [
            'view' => $context['view'],
            'periodStart' => $context['periodStart'],
            'periodEnd' => $context['periodEnd'],
            'periodLabel' => $context['periodLabel'],
            'exportedAt' => now(),
            'exportedBy' => $request->user(),
            'reservations' => $context['reservations'],
            'stats' => $context['stats'],
            'filters' => $context['filters'],
            'selectedRoom' => $selectedRoom,
        ])->setPaper('a4', 'landscape');

        $filename = sprintf(
            'planning-reservations-%s-au-%s.pdf',
            $context['periodStart']->format('Y-m-d'),
            $context['periodEnd']->format('Y-m-d')
        );

        return $pdf->download($filename);
    }

    /**
     * @return array{
     *     view: string,
     *     date: Carbon,
     *     periodStart: Carbon,
     *     periodEnd: Carbon,
     *     periodLabel: string,
     *     prevDate: Carbon,
     *     nextDate: Carbon,
     *     reservations: array<int, array<string, mixed>>,
     *     stats: array<string, int>,
     *     rooms: array<int, array<string, mixed>>,
     *     buildings: array<int, string>,
     *     filters: array<string, string>
     * }
     */
    private function buildPlanningContext(Request $request): array
    {
        $validated = $request->validate([
            'view' => ['nullable', Rule::in(['day', 'week', 'month'])],
            'date' => ['nullable', 'date_format:Y-m-d'],
            'room_id' => ['nullable', 'integer', 'exists:rooms,id'],
            'building' => ['nullable', 'string', 'max:120'],
            'type' => ['nullable', Rule::in(RoomType::values())],
            'status' => ['nullable', Rule::in(ReservationStatus::values())],
        ]);

        /** @var User $user */
        $user = $request->user();
        $view = $validated['view'] ?? 'week';
        $date = isset($validated['date'])
            ? Carbon::createFromFormat('Y-m-d', $validated['date'])->startOfDay()
            : today();

        [$periodStart, $periodEnd, $prevDate, $nextDate, $periodLabel] = match ($view) {
            'day' => [
                $date->copy(),
                $date->copy(),
                $date->copy()->subDay(),
                $date->copy()->addDay(),
                $date->locale('fr')->translatedFormat('l d F Y'),
            ],
            'month' => [
                $date->copy()->startOfMonth(),
                $date->copy()->endOfMonth(),
                $date->copy()->subMonthNoOverflow()->startOfMonth(),
                $date->copy()->addMonthNoOverflow()->startOfMonth(),
                ucfirst($date->locale('fr')->translatedFormat('F Y')),
            ],
            default => [
                $date->copy()->startOfWeek(Carbon::MONDAY),
                $date->copy()->endOfWeek(Carbon::SUNDAY),
                $date->copy()->subWeek(),
                $date->copy()->addWeek(),
                sprintf(
                    'Semaine du %s au %s',
                    $date->copy()->startOfWeek(Carbon::MONDAY)->format('d/m/Y'),
                    $date->copy()->endOfWeek(Carbon::SUNDAY)->format('d/m/Y')
                ),
            ],
        };

        $query = Reservation::query()
            ->with(['room', 'user'])
            ->whereBetween('reservation_date', [
                $periodStart->format('Y-m-d'),
                $periodEnd->format('Y-m-d'),
            ])
            ->when($validated['room_id'] ?? null, fn (Builder $q, int $roomId) => $q->where('room_id', $roomId))
            ->when($validated['building'] ?? null, fn (Builder $q, string $building) => $q->whereHas('room', fn (Builder $r) => $r->where('building', $building)))
            ->when($validated['type'] ?? null, fn (Builder $q, string $type) => $q->whereHas('room', fn (Builder $r) => $r->where('type', $type)))
            ->when($validated['status'] ?? null, fn (Builder $q, string $status) => $q->where('status', $status));

        if (! $user->isAdmin()) {
            $query->where(function (Builder $sub) use ($user): void {
                $sub->where('user_id', $user->id)
                    ->orWhereIn('status', ReservationStatus::blockingValues());
            });
        }

        $models = $query
            ->orderBy('reservation_date')
            ->orderBy('start_time')
            ->orderBy('room_id')
            ->get();

        $reservations = $models->map(function (Reservation $reservation) use ($user): array {
            $isOwnerOrAdmin = $user->isAdmin() || $reservation->user_id === $user->id;

            return [
                'id' => $reservation->id,
                'reservation_date' => $reservation->reservation_date->format('Y-m-d'),
                'start_time' => $reservation->start_time,
                'end_time' => $reservation->end_time,
                'reason' => $isOwnerOrAdmin ? $reservation->reason : 'Créneau réservé',
                'status' => $reservation->status->value,
                'status_label' => $reservation->status->label(),
                'is_owner' => $reservation->user_id === $user->id,
                'can_view_detail' => $isOwnerOrAdmin,
                'user' => [
                    'id' => $reservation->user->id,
                    'name' => $reservation->user->name,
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
                    'capacity' => $reservation->room->capacity,
                ],
            ];
        })->values()->all();

        $stats = [
            'total' => $models->count(),
            'approved' => $models->where('status', ReservationStatus::Approved)->count(),
            'pending' => $models->where('status', ReservationStatus::Pending)->count(),
            'rejected' => $models->where('status', ReservationStatus::Rejected)->count(),
            'canceled' => $models->where('status', ReservationStatus::Canceled)->count(),
        ];

        $roomsQuery = Room::query()->orderBy('building')->orderBy('name');
        if (! $user->isAdmin()) {
            $roomsQuery->active();
        }

        $rooms = $roomsQuery->get()->map(fn (Room $room): array => [
            'id' => $room->id,
            'name' => $room->name,
            'code' => $room->code,
            'building' => $room->building,
            'type' => $room->type->value,
            'type_label' => $room->type->label(),
        ])->values()->all();

        $buildings = Room::query()
            ->when(! $user->isAdmin(), fn (Builder $q) => $q->active())
            ->select('building')
            ->distinct()
            ->orderBy('building')
            ->pluck('building')
            ->values()
            ->all();

        return [
            'view' => $view,
            'date' => $date,
            'periodStart' => $periodStart,
            'periodEnd' => $periodEnd,
            'periodLabel' => $periodLabel,
            'prevDate' => $prevDate,
            'nextDate' => $nextDate,
            'reservations' => $reservations,
            'stats' => $stats,
            'rooms' => $rooms,
            'buildings' => $buildings,
            'filters' => [
                'room_id' => isset($validated['room_id']) ? (string) $validated['room_id'] : '',
                'building' => $validated['building'] ?? '',
                'type' => $validated['type'] ?? '',
                'status' => $validated['status'] ?? '',
            ],
        ];
    }
}
