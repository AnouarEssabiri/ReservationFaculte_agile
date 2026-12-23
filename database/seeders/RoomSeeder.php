<?php

namespace Database\Seeders;

use App\Enums\RoomType;
use App\Models\Room;
use Illuminate\Database\Seeder;

class RoomSeeder extends Seeder
{
    public function run(): void
    {
        $spaces = [
            [
                'code' => 'AMP-01',
                'name' => 'Amphithéâtre Al-Khwarizmi',
                'type' => RoomType::Room->value,
                'building' => 'Pavillon Central',
                'floor' => 'Rez-de-chaussée',
                'location' => 'Hall Principal — Entrée Est',
                'capacity' => 240,
                'description' => 'Grand amphithéâtre équipé pour les cours magistraux, conférences universitaires et colloques.',
                'equipment' => ['Vidéoprojecteur 4K', 'Sonorisation complète', 'Micros sans fil', 'Tableau motorisé', 'Climatisation', 'Accès PMR'],
                'is_active' => true,
            ],
            [
                'code' => 'SAL-A101',
                'name' => 'Salle de Cours A101',
                'type' => RoomType::Room->value,
                'building' => 'Pavillon A',
                'floor' => '1er étage',
                'location' => 'Aile Nord, porte 101',
                'capacity' => 60,
                'description' => 'Salle polyvalente lumineuse adaptée aux cours magistraux en demi-groupe et travaux dirigés.',
                'equipment' => ['Vidéoprojecteur HDMI', 'Tableau blanc magnétique', 'Wi-Fi universitaire', 'Climatisation'],
                'is_active' => true,
            ],
            [
                'code' => 'SAL-A204',
                'name' => 'Salle de Séminaire A204',
                'type' => RoomType::Room->value,
                'building' => 'Pavillon A',
                'floor' => '2e étage',
                'location' => 'Aile Sud, porte 204',
                'capacity' => 30,
                'description' => 'Espace modulable destiné aux soutenances de PFE, séminaires de recherche et réunions pédagogiques.',
                'equipment' => ['Écran interactif 75"', 'Visioconférence', 'Tableau blanc', 'Prises individuelles', 'Climatisation'],
                'is_active' => true,
            ],
            [
                'code' => 'SAL-B105',
                'name' => 'Salle TD B105',
                'type' => RoomType::Room->value,
                'building' => 'Pavillon B',
                'floor' => '1er étage',
                'location' => 'Couloir Mathématiques',
                'capacity' => 45,
                'description' => 'Salle de travaux dirigés équipée de doubles tableaux pour les séances de mathématiques et statistiques.',
                'equipment' => ['Double tableau blanc', 'Vidéoprojecteur', 'Wi-Fi universitaire'],
                'is_active' => true,
            ],
            [
                'code' => 'LAB-INF-01',
                'name' => 'Laboratoire Informatique & Génie Logiciel L1',
                'type' => RoomType::Laboratory->value,
                'building' => 'Bâtiment Informatique',
                'floor' => '1er étage',
                'location' => 'Aile Logiciel, salle L1',
                'capacity' => 32,
                'description' => 'Laboratoire équipé de 32 postes de développement Linux/Windows pour les TP de programmation et bases de données.',
                'equipment' => ['32 postes de travail', 'Serveur local', 'Vidéoprojecteur', 'Réseau Gigabit', 'Climatisation'],
                'is_active' => true,
            ],
            [
                'code' => 'LAB-INF-02',
                'name' => 'Laboratoire Réseaux & Cybersécurité L2',
                'type' => RoomType::Laboratory->value,
                'building' => 'Bâtiment Informatique',
                'floor' => '2e étage',
                'location' => 'Aile Systèmes, salle L2',
                'capacity' => 24,
                'description' => 'Laboratoire dédié aux travaux pratiques réseaux, administration systèmes et architectures distribuées.',
                'equipment' => ['24 postes doubles écrans', 'Baie de brassage pédagogique', 'Routeurs et commutateurs', 'Vidéoprojecteur', 'Climatisation'],
                'is_active' => true,
            ],
            [
                'code' => 'LAB-PHY-01',
                'name' => 'Laboratoire de Physique Appliquée & Électronique',
                'type' => RoomType::Laboratory->value,
                'building' => 'Bloc Sciences',
                'floor' => 'Rez-de-chaussée',
                'location' => 'Aile Physique, porte P04',
                'capacity' => 20,
                'description' => 'Laboratoire expérimental équipé de paillasses sécurisées, oscilloscopes numériques et bancs d\'optique.',
                'equipment' => ['10 paillasses électroniques', 'Oscilloscopes numériques', 'Alimentations stabilisées', 'Tableau blanc', 'Ventilation sécurisée'],
                'is_active' => true,
            ],
            [
                'code' => 'LAB-CHM-01',
                'name' => 'Laboratoire de Chimie Analytique',
                'type' => RoomType::Laboratory->value,
                'building' => 'Bloc Sciences',
                'floor' => '1er étage',
                'location' => 'Aile Chimie, porte C12',
                'capacity' => 18,
                'description' => 'Laboratoire de chimie analytique muni de hottes aspirantes et d\'équipements de sécurité réglementaires.',
                'equipment' => ['Hottes aspirantes', 'Paillasses anti-acides', 'Douche de sécurité', 'Spectrophotomètres'],
                'is_active' => true,
            ],
            [
                'code' => 'SAL-C302',
                'name' => 'Salle d\'Examen C302 (Maintenance)',
                'type' => RoomType::Room->value,
                'building' => 'Pavillon C',
                'floor' => '3e étage',
                'location' => 'Aile Ouest, porte 302',
                'capacity' => 80,
                'description' => 'Grande salle d\'examen actuellement désactivée pour travaux de rénovation électrique.',
                'equipment' => ['Tables individuelles', 'Tableau blanc', 'Horloge murale'],
                'is_active' => false,
            ],
        ];

        foreach ($spaces as $space) {
            Room::query()->updateOrCreate(
                ['code' => $space['code']],
                $space
            );
        }
    }
}
