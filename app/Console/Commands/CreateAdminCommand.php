<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateAdminCommand extends Command
{
    protected $signature = 'app:create-admin
        {--name= : Nom complet de l\'administrateur}
        {--email= : Adresse e-mail de l\'administrateur}
        {--department= : Département ou service (optionnel)}';

    protected $description = 'Créer un compte administrateur de manière interactive et sécurisée';

    public function handle(): int
    {
        $this->info('=== Création d\'un compte Administrateur (ReservationFaculte) ===');

        $name = (string) ($this->option('name') ?: $this->ask('Nom complet'));
        $email = strtolower(trim((string) ($this->option('email') ?: $this->ask('Adresse e-mail'))));
        $department = $this->option('department') ?? $this->ask('Département / Service (optionnel)', 'Administration');
        $password = (string) $this->secret('Mot de passe (minimum 8 caractères)');
        $passwordConfirmation = (string) $this->secret('Confirmer le mot de passe');

        $validator = Validator::make([
            'name' => $name,
            'email' => $email,
            'department' => $department,
            'password' => $password,
            'password_confirmation' => $passwordConfirmation,
        ], [
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'department' => ['nullable', 'string', 'max:120'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ], [
            'name.required' => 'Le nom complet est obligatoire.',
            'email.required' => 'L\'adresse e-mail est obligatoire.',
            'email.email' => 'L\'adresse e-mail est invalide.',
            'email.unique' => 'Un compte existe déjà avec cette adresse e-mail.',
            'password.confirmed' => 'La confirmation du mot de passe ne correspond pas.',
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $admin = User::query()->create([
            'name' => $name,
            'email' => $email,
            'department' => $department ?: null,
            'password' => Hash::make($password),
            'role' => UserRole::Admin,
            'email_verified_at' => now(),
        ]);

        $this->newLine();
        $this->info("Compte administrateur créé avec succès : {$admin->name} ({$admin->email}).");

        return self::SUCCESS;
    }
}
