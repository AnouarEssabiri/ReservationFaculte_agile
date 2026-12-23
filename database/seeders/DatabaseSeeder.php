<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed demo university spaces without creating a hardcoded production administrator.
     * Use `php artisan app:create-admin` to create an administrator account interactively.
     */
    public function run(): void
    {
        $this->call([
            RoomSeeder::class,
        ]);
    }
}
