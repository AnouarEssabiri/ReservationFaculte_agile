<?php

namespace App\Models;

use App\Enums\ReservationStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reservation extends Model
{
    /** @use HasFactory<\Database\Factories\ReservationFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'room_id',
        'reservation_date',
        'start_time',
        'end_time',
        'reason',
        'status',
        'admin_note',
        'reviewed_by',
        'reviewed_at',
        'canceled_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'reservation_date' => 'date:Y-m-d',
            'status' => ReservationStatus::class,
            'reviewed_at' => 'datetime',
            'canceled_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function isBlocking(): bool
    {
        return $this->status instanceof ReservationStatus && $this->status->isBlocking();
    }

    public function canBeCanceledByUser(): bool
    {
        return $this->status instanceof ReservationStatus && $this->status->isCancellableByUser();
    }

    public function scopeBlocking(Builder $query): Builder
    {
        return $query->whereIn('status', ReservationStatus::blockingValues());
    }

    /**
     * Half-open interval overlap check: [start_time, end_time) overlaps [startTime, endTime)
     * iff start_time < endTime AND end_time > startTime.
     */
    public function scopeOverlapping(
        Builder $query,
        int $roomId,
        string $date,
        string $startTime,
        string $endTime,
        ?int $excludeReservationId = null
    ): Builder {
        return $query
            ->where('room_id', $roomId)
            ->whereDate('reservation_date', $date)
            ->blocking()
            ->where('start_time', '<', $endTime)
            ->where('end_time', '>', $startTime)
            ->when($excludeReservationId !== null, fn (Builder $q) => $q->where('id', '!=', $excludeReservationId));
    }
}
