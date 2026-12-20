<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\Room;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AvailabilityController extends Controller
{
    public function index(Request $request): Response
    {
        $today = now('Africa/Casablanca')->toDateString();

        $filters = $request->validate([
            'date' => ['nullable', 'required_with:start_time,end_time', 'date_format:Y-m-d', "after_or_equal:{$today}"],
            'start_time' => ['nullable', 'required_with:date,end_time', 'date_format:H:i'],
            'end_time' => ['nullable', 'required_with:date,start_time', 'date_format:H:i', 'after:start_time'],
        ], [
            'date.after_or_equal' => 'La date doit être aujourd’hui ou une date future.',
            'end_time.after' => 'L’heure de fin doit être postérieure à l’heure de début.',
            'required_with' => 'La date et les deux horaires sont obligatoires pour lancer la recherche.',
        ]);

        $searched = isset($filters['date'], $filters['start_time'], $filters['end_time']);
        $rooms = collect();

        if ($searched) {
            $start = $filters['start_time'].':00';
            $end = $filters['end_time'].':00';

            $rooms = Room::query()
                ->where('is_active', true)
                ->whereDoesntHave('reservations', function (Builder $query) use ($filters, $start, $end) {
                    $query->whereDate('date', $filters['date'])
                        ->whereIn('status', [Reservation::PENDING, Reservation::APPROVED])
                        ->where('start_time', '<', $end)
                        ->where('end_time', '>', $start);
                })
                ->orderBy('name')
                ->get(['id', 'code', 'name', 'capacity', 'equipment', 'building', 'type']);
        }

        return Inertia::render('Availability/Index', [
            'rooms' => $rooms,
            'filters' => $filters,
            'searched' => $searched,
        ]);
    }
}
