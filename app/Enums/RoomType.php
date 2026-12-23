<?php

namespace App\Enums;

enum RoomType: string
{
    case Room = 'room';
    case Laboratory = 'laboratory';

    public function label(): string
    {
        return match ($this) {
            self::Room => 'Salle',
            self::Laboratory => 'Laboratoire',
        };
    }

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
