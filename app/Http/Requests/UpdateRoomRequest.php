<?php

namespace App\Http\Requests;

use App\Enums\RoomType;
use App\Models\Room;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRoomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Room|null $room */
        $room = $this->route('room');

        return [
            'name' => ['required', 'string', 'min:2', 'max:150'],
            'code' => ['required', 'string', 'min:2', 'max:40', Rule::unique('rooms', 'code')->ignore($room?->id)],
            'type' => ['required', Rule::in(RoomType::values())],
            'building' => ['required', 'string', 'max:120'],
            'floor' => ['nullable', 'string', 'max:40'],
            'location' => ['nullable', 'string', 'max:180'],
            'capacity' => ['required', 'integer', 'min:1', 'max:2000'],
            'description' => ['nullable', 'string', 'max:2000'],
            'equipment' => ['nullable', 'array'],
            'equipment.*' => ['string', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Le nom de l\'espace est obligatoire.',
            'code.required' => 'Le code identifiant est obligatoire.',
            'code.unique' => 'Ce code identifiant est déjà utilisé par un autre espace.',
            'type.required' => 'Le type d\'espace (salle ou laboratoire) est obligatoire.',
            'type.in' => 'Le type sélectionné est invalide.',
            'building.required' => 'Le bâtiment est obligatoire.',
            'capacity.required' => 'La capacité d\'accueil est obligatoire.',
            'capacity.integer' => 'La capacité doit être un nombre entier.',
            'capacity.min' => 'La capacité doit être d\'au moins 1 place.',
        ];
    }
}
