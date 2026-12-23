<?php

namespace App\Http\Controllers;

use App\Enums\ReservationStatus;
use App\Enums\RoomType;
use App\Models\Reservation;
use App\Models\Room;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $userReservations = Reservation::query()->where('user_id', $user->id);

        $stats = [
            'total_reservations' => (clone $userReservations)->count(),
            'pending' => (clone $userReservations)->where('status', ReservationStatus::Pending)->count(),
            'approved' => (clone $userReservations)->where('status', ReservationStatus::Approved)->count(),
            'rejected' => (clone $userReservations)->where('status', ReservationStatus::Rejected)->count(),
            'canceled' => (clone $userReservations)->where('status', ReservationStatus::Canceled)->count(),
            'active_rooms' => Room::query()->active()->ofType(RoomType::Room)->count(),
            'active_labs' => Room::query()->active()->ofType(RoomType::Laboratory)->count(),
        ];

        $upcomingReservations = Reservation::query()
            ->with('room')
            ->where('user_id', $user->id)
            ->whereDate('reservation_date', '>=', today())
            ->whereIn('status', ReservationStatus::blockingValues())
            ->orderBy('reservation_date')
            ->orderBy('start_time')
            ->limit(5)
            ->get()
            ->map(fn (Reservation $reservation): array => [
                'id' => $reservation->id,
                'reservation_date' => $reservation->reservation_date->format('Y-m-d'),
                'start_time' => $reservation->start_time,
                'end_time' => $reservation->end_time,
                'reason' => $reservation->reason,
                'status' => $reservation->status->value,
                'status_label' => $reservation->status->label(),
                'room' => [
                    'id' => $reservation->room->id,
                    'name' => $reservation->room->name,
                    'code' => $reservation->room->code,
                    'type' => $reservation->room->type->value,
                    'type_label' => $reservation->room->type->label(),
                    'building' => $reservation->room->building,
                ],
            ]);

        $buildings = Room::query()
            ->active()
            ->select('building')
            ->distinct()
            ->orderBy('building')
            ->pluck('building')
            ->values();

        return Inertia::render('Dashboard', [
            'stats' => $stats,
            'upcomingReservations' => $upcomingReservations,
            'buildings' => $buildings,
            'today' => today()->format('Y-m-d'),
        ]);
    }
}
