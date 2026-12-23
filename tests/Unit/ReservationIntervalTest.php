<?php

namespace Tests\Unit;

use App\Enums\ReservationStatus;
use App\Services\ReservationService;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class ReservationIntervalTest extends TestCase
{
    public function test_adjacent_half_open_intervals_do_not_overlap(): void
    {
        $this->assertFalse(ReservationService::intervalsOverlap('09:00', '10:00', '10:00', '11:00'));
        $this->assertFalse(ReservationService::intervalsOverlap('10:00', '11:00', '09:00', '10:00'));
    }

    public function test_overlapping_intervals_are_detected(): void
    {
        $this->assertTrue(ReservationService::intervalsOverlap('09:00', '10:30', '10:00', '11:00'));
        $this->assertTrue(ReservationService::intervalsOverlap('09:00', '12:00', '10:00', '11:00'));
        $this->assertTrue(ReservationService::intervalsOverlap('09:00', '10:00', '09:00', '10:00'));
    }

    public function test_invalid_time_interval_throws_validation_exception(): void
    {
        $service = new ReservationService;

        $this->expectException(ValidationException::class);
        $service->assertValidTimeInterval('11:00', '10:00');
    }

    public function test_equal_start_and_end_time_throws_validation_exception(): void
    {
        $service = new ReservationService;

        $this->expectException(ValidationException::class);
        $service->assertValidTimeInterval('10:00', '10:00');
    }

    public function test_blocking_status_rules(): void
    {
        $this->assertTrue(ReservationStatus::Pending->isBlocking());
        $this->assertTrue(ReservationStatus::Approved->isBlocking());
        $this->assertFalse(ReservationStatus::Rejected->isBlocking());
        $this->assertFalse(ReservationStatus::Canceled->isBlocking());
    }
}
