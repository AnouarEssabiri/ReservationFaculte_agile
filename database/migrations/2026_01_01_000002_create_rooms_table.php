<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rooms', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 150);
            $table->string('code', 40)->unique();
            $table->string('type', 20)->index(); // room | laboratory
            $table->string('building', 120)->index();
            $table->string('floor', 40)->nullable();
            $table->string('location', 180)->nullable();
            $table->unsignedInteger('capacity')->index();
            $table->text('description')->nullable();
            $table->json('equipment')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();

            $table->index(['type', 'is_active']);
            $table->index(['building', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rooms');
    }
};
