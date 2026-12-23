<?php

namespace App\Models;

use App\Enums\ReservationStatus;
use App\Enums\RoomType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Room extends Model
{
    /** @use HasFactory<\Database\Factories\RoomFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'code',
        'type',
        'building',
        'floor',
        'location',
        'capacity',
        'description',
        'equipment',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => RoomType::class,
            'capacity' => 'integer',
            'equipment' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeOfType(Builder $query, string|RoomType $type): Builder
    {
        $value = $type instanceof RoomType ? $type->value : $type;

        return $query->where('type', $value);
    }

    /**
     * Scope spaces that have NO blocking reservation overlapping [startTime, endTime) on the given date.
     */
    public function scopeAvailableDuring(
        Builder $query,
        string $date,
        string $startTime,
        string $endTime
    ): Builder {
        return $query->whereDoesntHave('reservations', function (Builder $sub) use ($date, $startTime, $endTime): void {
            $sub->whereDate('reservation_date', $date)
                ->whereIn('status', ReservationStatus::blockingValues())
                ->where('start_time', '<', $endTime)
                ->where('end_time', '>', $startTime);
        });
    }
}
