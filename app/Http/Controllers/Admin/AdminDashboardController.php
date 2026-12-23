<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ReservationStatus;
use App\Enums\RoomType;
use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\Room;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __invoke(): Response
    {
        $stats = [
            'total_rooms' => Room::query()->ofType(RoomType::Room)->count(),
            'total_laboratories' => Room::query()->ofType(RoomType::Laboratory)->count(),
            'available_spaces' => Room::query()->active()->count(),
            'inactive_spaces' => Room::query()->where('is_active', false)->count(),
            'pending_reservations' => Reservation::query()->where('status', ReservationStatus::Pending)->count(),
            'approved_reservations' => Reservation::query()->where('status', ReservationStatus::Approved)->count(),
            'rejected_reservations' => Reservation::query()->where('status', ReservationStatus::Rejected)->count(),
            'canceled_reservations' => Reservation::query()->where('status', ReservationStatus::Canceled)->count(),
        ];

        $recentReservations = Reservation::query()
            ->with(['user', 'room'])
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn (Reservation $reservation): array => [
                'id' => $reservation->id,
                'reservation_date' => $reservation->reservation_date->format('Y-m-d'),
                'start_time' => $reservation->start_time,
                'end_time' => $reservation->end_time,
                'reason' => $reservation->reason,
                'status' => $reservation->status->value,
                'status_label' => $reservation->status->label(),
                'created_at' => $reservation->created_at?->format('d/m/Y H:i'),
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

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'recentReservations' => $recentReservations,
        ]);
    }
}
