<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('room_id')->constrained()->restrictOnDelete();
            $table->date('date');
            $table->time('start_time');
            $table->time('end_time');
            $table->text('purpose');
            $table->string('status')->default('pending');
            $table->text('admin_note')->nullable();
            $table->timestamps();
            $table->index(['room_id', 'date', 'status', 'start_time', 'end_time']);
        });
    }

    public function down(): void { Schema::dropIfExists('reservations'); }
};
