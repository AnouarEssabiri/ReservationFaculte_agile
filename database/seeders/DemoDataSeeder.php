<?php

namespace Database\Seeders;

use App\Enums\ReservationStatus;
use App\Enums\UserRole;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    /**
     * Populate realistic demonstration users and reservations for local evaluation.
     * Passwords default to a local-only placeholder overridable via DEMO_SEED_PASSWORD.
     */
    public function run(): void
    {
        $this->call(RoomSeeder::class);

        $demoPassword = env('DEMO_SEED_PASSWORD', 'ChangeMeDemo2026!');

        $admin = User::query()->updateOrCreate(
            ['email' => 'admin.demo@reservationfaculte.local'],
            [
                'name' => 'Administration FSBM',
                'password' => Hash::make($demoPassword),
                'role' => UserRole::Admin,
                'department' => 'Scolarité & Logistique',
                'email_verified_at' => now(),
            ]
        );

        $teacher1 = User::query()->updateOrCreate(
            ['email' => 'prof.informatique@reservationfaculte.local'],
            [
                'name' => 'Pr. Karim Bennani',
                'password' => Hash::make($demoPassword),
                'role' => UserRole::User,
                'department' => 'Département Informatique',
                'email_verified_at' => now(),
            ]
        );

        $teacher2 = User::query()->updateOrCreate(
            ['email' => 'prof.physique@reservationfaculte.local'],
            [
                'name' => 'Pr. Nadia El Amrani',
                'password' => Hash::make($demoPassword),
                'role' => UserRole::User,
                'department' => 'Département Physique',
                'email_verified_at' => now(),
            ]
        );

        $rooms = Room::query()->active()->orderBy('id')->get();
        if ($rooms->isEmpty()) {
            return;
        }

        $samples = [
            [
                'user_id' => $teacher1->id,
                'room_id' => $rooms[0]->id,
                'reservation_date' => today()->format('Y-m-d'),
                'start_time' => '09:00',
                'end_time' => '11:00',
                'reason' => 'Cours magistral Génie Logiciel — S5',
                'status' => ReservationStatus::Approved,
                'admin_note' => 'Confirmé par l\'administration.',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now()->subDay(),
            ],
            [
                'user_id' => $teacher2->id,
                'room_id' => $rooms[min(1, $rooms->count() - 1)]->id,
                'reservation_date' => today()->addDay()->format('Y-m-d'),
                'start_time' => '14:00',
                'end_time' => '16:30',
                'reason' => 'Travaux pratiques d\'électronique et mesures',
                'status' => ReservationStatus::Pending,
                'admin_note' => null,
                'reviewed_by' => null,
                'reviewed_at' => null,
            ],
            [
                'user_id' => $teacher1->id,
                'room_id' => $rooms[min(2, $rooms->count() - 1)]->id,
                'reservation_date' => today()->addDays(2)->format('Y-m-d'),
                'start_time' => '10:00',
                'end_time' => '12:00',
                'reason' => 'Atelier TP Scrum & Jira — Master',
                'status' => ReservationStatus::Approved,
                'admin_note' => 'Vidéoprojecteur vérifié.',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
            ],
            [
                'user_id' => $teacher2->id,
                'room_id' => $rooms[0]->id,
                'reservation_date' => today()->addDays(3)->format('Y-m-d'),
                'start_time' => '15:00',
                'end_time' => '17:00',
                'reason' => 'Soutenance de projet de fin d\'études',
                'status' => ReservationStatus::Rejected,
                'admin_note' => 'Maintenance technique prévue sur l\'amphithéâtre.',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
            ],
        ];

        foreach ($samples as $sample) {
            Reservation::query()->firstOrCreate(
                [
                    'room_id' => $sample['room_id'],
                    'reservation_date' => $sample['reservation_date'],
                    'start_time' => $sample['start_time'],
                    'end_time' => $sample['end_time'],
                ],
                $sample
            );
        }
    }
}
