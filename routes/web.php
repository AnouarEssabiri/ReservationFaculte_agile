<?php

use App\Http\Controllers\AdminReservationController;
use App\Http\Controllers\AvailabilityController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\RoomController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');
    Route::get('/espaces', [RoomController::class, 'index'])->name('rooms.index');
    Route::get('/espaces/{room}', [RoomController::class, 'show'])->name('rooms.show');
    Route::get('/disponibilites', [AvailabilityController::class, 'index'])->name('availability.index');
    Route::get('/mes-reservations', [ReservationController::class, 'index'])->name('reservations.index');
    Route::get('/espaces/{room}/reserver', [ReservationController::class, 'create'])->name('reservations.create');
    Route::post('/espaces/{room}/reserver', [ReservationController::class, 'store'])->name('reservations.store');
    Route::get('/mes-reservations/{reservation}', [ReservationController::class, 'show'])->name('reservations.show');
    Route::patch('/mes-reservations/{reservation}/annuler', [ReservationController::class, 'cancel'])->name('reservations.cancel');
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::middleware('admin')->prefix('administration')->name('admin.')->group(function () {
        Route::get('/espaces', [RoomController::class, 'adminIndex'])->name('rooms.index');
        Route::get('/espaces/creer', [RoomController::class, 'create'])->name('rooms.create');
        Route::post('/espaces', [RoomController::class, 'store'])->name('rooms.store');
        Route::get('/espaces/{room}/modifier', [RoomController::class, 'edit'])->name('rooms.edit');
        Route::put('/espaces/{room}', [RoomController::class, 'update'])->name('rooms.update');
        Route::patch('/espaces/{room}/desactiver', [RoomController::class, 'deactivate'])->name('rooms.deactivate');
        Route::get('/reservations', [AdminReservationController::class, 'index'])->name('reservations.index');
        Route::patch('/reservations/{reservation}/approuver', [AdminReservationController::class, 'approve'])->name('reservations.approve');
        Route::patch('/reservations/{reservation}/refuser', [AdminReservationController::class, 'reject'])->name('reservations.reject');
    });
});

require __DIR__ . '/auth.php';
