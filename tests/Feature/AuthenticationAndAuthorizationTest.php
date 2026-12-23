<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthenticationAndAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_with_ordinary_user_role(): void
    {
        $response = $this->post('/register', [
            'name' => 'Amine El Idrissi',
            'email' => 'amine.elidrissi@faculte.edu',
            'department' => 'Informatique',
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
        ]);

        $response->assertRedirect(route('dashboard'));
        $this->assertAuthenticated();

        $user = User::query()->where('email', 'amine.elidrissi@faculte.edu')->firstOrFail();
        $this->assertSame(UserRole::User, $user->role);
        $this->assertFalse($user->isAdmin());
    }

    public function test_user_can_login_and_logout(): void
    {
        $user = User::factory()->create([
            'email' => 'etudiant@faculte.edu',
            'password' => 'MotDePasse2026!',
        ]);

        $this->post('/login', [
            'email' => 'etudiant@faculte.edu',
            'password' => 'MotDePasse2026!',
        ])->assertRedirect(route('dashboard'));

        $this->assertAuthenticatedAs($user);

        $this->post('/logout')->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_admin_login_redirects_to_admin_dashboard(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@faculte.edu',
            'password' => 'AdminPass2026!',
        ]);

        $this->post('/login', [
            'email' => 'admin@faculte.edu',
            'password' => 'AdminPass2026!',
        ])->assertRedirect(route('admin.dashboard'));

        $this->assertAuthenticatedAs($admin);
    }

    public function test_password_confirmation_works(): void
    {
        $user = User::factory()->create(['password' => 'ConfirmMe123!']);

        $this->actingAs($user)
            ->post('/confirm-password', ['password' => 'ConfirmMe123!'])
            ->assertRedirect(route('dashboard'));

        $this->actingAs($user)
            ->post('/confirm-password', ['password' => 'wrong-password'])
            ->assertSessionHasErrors('password');
    }

    public function test_ordinary_user_cannot_access_admin_routes(): void
    {
        $user = User::factory()->create();
        $room = Room::factory()->create();
        $reservation = Reservation::factory()->create();

        $this->actingAs($user)->get(route('admin.dashboard'))->assertForbidden();
        $this->actingAs($user)->get(route('admin.spaces.index'))->assertForbidden();
        $this->actingAs($user)->post(route('admin.spaces.store'), [])->assertForbidden();
        $this->actingAs($user)->patch(route('admin.spaces.toggle-status', $room))->assertForbidden();
        $this->actingAs($user)->get(route('admin.reservations.index'))->assertForbidden();
        $this->actingAs($user)->patch(route('admin.reservations.approve', $reservation))->assertForbidden();
        $this->actingAs($user)->patch(route('admin.reservations.reject', $reservation))->assertForbidden();
    }

    public function test_guests_are_redirected_to_login_from_protected_routes(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));
        $this->get(route('spaces.index'))->assertRedirect(route('login'));
        $this->get(route('reservations.index'))->assertRedirect(route('login'));
        $this->get(route('admin.dashboard'))->assertRedirect(route('login'));
    }

    public function test_admin_dashboard_displays_accurate_statistics(): void
    {
        $admin = User::factory()->admin()->create();
        Room::factory()->room()->count(2)->create(['is_active' => true]);
        Room::factory()->laboratory()->create(['is_active' => true]);
        Room::factory()->room()->inactive()->create();

        $room = Room::query()->firstOrFail();
        Reservation::factory()->create(['room_id' => $room->id]);
        Reservation::factory()->approved($admin)->create(['room_id' => $room->id, 'start_time' => '11:00', 'end_time' => '12:00']);
        Reservation::factory()->rejected($admin)->create(['room_id' => $room->id, 'start_time' => '12:00', 'end_time' => '13:00']);
        Reservation::factory()->canceled()->create(['room_id' => $room->id, 'start_time' => '13:00', 'end_time' => '14:00']);

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('stats.total_rooms', 3)
                ->where('stats.total_laboratories', 1)
                ->where('stats.available_spaces', 3)
                ->where('stats.pending_reservations', 1)
                ->where('stats.approved_reservations', 1)
                ->where('stats.rejected_reservations', 1)
                ->where('stats.canceled_reservations', 1)
            );
    }

    public function test_create_admin_artisan_command_creates_admin_interactively(): void
    {
        $this->artisan('app:create-admin')
            ->expectsQuestion('Nom complet', 'Dr. Nadia Tazi')
            ->expectsQuestion('Adresse e-mail', 'nadia.tazi@faculte.edu')
            ->expectsQuestion('Département / Service (optionnel)', 'Décanat')
            ->expectsQuestion('Mot de passe (minimum 8 caractères)', 'SecureAdmin#2026')
            ->expectsQuestion('Confirmer le mot de passe', 'SecureAdmin#2026')
            ->assertSuccessful();

        $admin = User::query()->where('email', 'nadia.tazi@faculte.edu')->firstOrFail();
        $this->assertTrue($admin->isAdmin());
    }
}
