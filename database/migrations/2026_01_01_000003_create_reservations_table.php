<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('room_id')->constrained()->cascadeOnDelete();
            $table->date('reservation_date')->index();
            $table->string('start_time', 5); // HH:MM
            $table->string('end_time', 5);   // HH:MM
            $table->text('reason');
            $table->string('status', 20)->default('pending')->index(); // pending | approved | rejected | canceled
            $table->text('admin_note')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamp('canceled_at')->nullable();
            $table->timestamps();

            $table->index(['room_id', 'reservation_date', 'status', 'start_time', 'end_time'], 'reservations_slot_lookup_idx');
            $table->index(['user_id', 'status', 'reservation_date'], 'reservations_user_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};
