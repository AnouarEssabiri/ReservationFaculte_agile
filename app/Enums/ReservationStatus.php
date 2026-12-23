<?php

namespace App\Enums;

enum ReservationStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';
    case Rejected = 'rejected';
    case Canceled = 'canceled';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'En attente',
            self::Approved => 'Approuvée',
            self::Rejected => 'Refusée',
            self::Canceled => 'Annulée',
        };
    }

    public function isBlocking(): bool
    {
        return in_array($this, [self::Pending, self::Approved], true);
    }

    public function isCancellableByUser(): bool
    {
        return in_array($this, [self::Pending, self::Approved], true);
    }

    /**
     * @return array<int, string>
     */
    public static function blockingValues(): array
    {
        return [self::Pending->value, self::Approved->value];
    }

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
