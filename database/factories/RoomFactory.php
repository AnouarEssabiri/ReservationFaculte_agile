<?php

namespace Database\Factories;

use App\Enums\RoomType;
use App\Models\Room;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Room>
 */
class RoomFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $type = fake()->randomElement(RoomType::cases());
        $prefix = $type === RoomType::Laboratory ? 'LAB' : 'SAL';

        return [
            'name' => ($type === RoomType::Laboratory ? 'Laboratoire ' : 'Salle ').fake()->unique()->bothify('??-###'),
            'code' => strtoupper($prefix.'-'.fake()->unique()->bothify('?###')),
            'type' => $type,
            'building' => fake()->randomElement(['Pavillon A', 'Pavillon B', 'Bloc Sciences', 'Bâtiment Informatique']),
            'floor' => fake()->randomElement(['Rez-de-chaussée', '1er étage', '2e étage', '3e étage']),
            'location' => fake()->randomElement(['Aile Nord', 'Aile Sud', 'Aile Est', 'Aile Ouest']),
            'capacity' => $type === RoomType::Laboratory ? fake()->numberBetween(16, 40) : fake()->numberBetween(25, 160),
            'description' => fake()->sentence(12),
            'equipment' => $type === RoomType::Laboratory
                ? ['Postes informatiques', 'Vidéoprojecteur', 'Réseau fibre', 'Climatisation']
                : ['Vidéoprojecteur', 'Tableau blanc', 'Système audio', 'Climatisation'],
            'is_active' => true,
        ];
    }

    public function room(): static
    {
        return $this->state(fn (): array => [
            'type' => RoomType::Room,
        ]);
    }

    public function laboratory(): static
    {
        return $this->state(fn (): array => [
            'type' => RoomType::Laboratory,
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn (): array => [
            'is_active' => false,
        ]);
    }
}
