<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'room_id' => ['required', 'integer', 'exists:rooms,id'],
            'reservation_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'room_id.required' => 'Veuillez sélectionner une salle ou un laboratoire.',
            'room_id.exists' => 'L\'espace sélectionné est introuvable.',
            'reservation_date.required' => 'Veuillez indiquer une date de réservation.',
            'reservation_date.date_format' => 'Le format de la date doit être AAAA-MM-JJ.',
            'reservation_date.after_or_equal' => 'La date de réservation ne peut pas être antérieure à aujourd\'hui.',
            'start_time.required' => 'Veuillez indiquer une heure de début.',
            'start_time.date_format' => 'L\'heure de début doit être au format HH:MM.',
            'end_time.required' => 'Veuillez indiquer une heure de fin.',
            'end_time.date_format' => 'L\'heure de fin doit être au format HH:MM.',
            'end_time.after' => 'L\'heure de fin doit être strictement postérieure à l\'heure de début.',
            'reason.required' => 'Veuillez préciser le motif de la réservation.',
            'reason.min' => 'Le motif doit contenir au moins 5 caractères.',
            'reason.max' => 'Le motif ne doit pas dépasser 1000 caractères.',
        ];
    }
}
