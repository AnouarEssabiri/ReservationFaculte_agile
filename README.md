# ReservationFaculte — Système de Gestion des Réservations de Salles et Laboratoires

Application web complète de gestion des salles de cours, laboratoires, demandes de réservation, validations administratives, planning interactif et export PDF officiel pour affichage dans le hall universitaire (**Faculté des Sciences Ben M'Sick — Université Hassan II de Casablanca**).

---

## 1. Architecture et Stack Technique

| Couche | Technologies |
| --- | --- |
| **Backend** | PHP 8.3, Laravel 12, Eloquent ORM, Form Requests, Policies, Middleware RBAC |
| **Frontend** | Inertia.js 2, React 18, TypeScript, Tailwind CSS v4, Lucide Icons, Ziggy |
| **Export PDF** | `barryvdh/laravel-dompdf` (template A4 paysage prêt pour impression/affichage hall) |
| **Base de données** | SQLite (développement/tests) ou MySQL / PostgreSQL (production) |
| **Qualité & Tests** | PHPUnit 11 (tests Feature & Unit), TypeScript `tsc --noEmit`, Vite 7 build |

---

## 2. Fonctionnalités Implémentées

### A. Authentification et gestion des rôles (RBAC)
- Inscription, connexion, déconnexion, réinitialisation de mot de passe et gestion de profil.
- Deux rôles distincts : **Enseignant / Utilisateur** (`user`) et **Administrateur** (`admin`).
- Protection serveur complète via middlewares (`auth`, `admin`), `RoomPolicy` et `ReservationPolicy`.

### B. Gestion des salles et laboratoires (Administrateur)
- Création, modification, recherche multicritères (nom, code, bâtiment, type, statut).
- Définition du nom, code référence, type (`Salle` / `Laboratoire`), bâtiment, étage, localisation, capacité, description et liste d'équipements.
- Activation/désactivation rapide et suppression sécurisée (refusée automatiquement si des réservations actives ou en attente existent).

### C. Consultation des disponibilités (Enseignant)
- Recherche en temps réel des espaces disponibles à partir des réservations réelles en base.
- Filtres : recherche libre, type d'espace, bâtiment, **équipement**, capacité minimale, date, heure de début et heure de fin.
- Visualisation détaillée des créneaux occupés et libres pour chaque salle.

### D. Demandes de réservation et prévention des conflits
- Soumission d'une demande avec statut initial `En attente` (`pending`).
- Validation stricte serveur des dates, horaires (`[début, fin)` demi-ouvert) et champs obligatoires.
- **Anti-chevauchement garanti** : vérification serveur + verrou atomique (`Cache::lock`) + transaction SQL (`DB::transaction` avec `lockForUpdate()`).
- Annulation par l'enseignant de ses propres demandes éligibles.

### E. Administration et validation des demandes
- Tableau de bord administrateur avec statistiques (en attente, approuvées, refusées, salles actives).
- Approbation (avec re-vérification transactionnelle des conflits) ou refus avec motif administratif.
- Historique complet et filtrage par statut, espace et recherche.

### F. Planning interactif et Export PDF officiel
- Interface **Planning** (`/planning`) avec vues **Jour** (par salle), **Semaine** et **Mois**.
- Navigation temporelle (`Précédent`, `Aujourd'hui`, `Suivant`, sélecteur de date) et filtres (salle, bâtiment, type, statut).
- **Export PDF** (`/planning/export-pdf`) au format A4 paysage incluant l'en-tête universitaire, la période, la date d'export, les indicateurs de synthèse, les filtres appliqués et le tableau des créneaux avec badges de statut.

---

## 3. Installation et Configuration

### Prérequis
- PHP 8.2+ (recommandé : PHP 8.3) avec extensions `pdo_sqlite` (ou `pdo_mysql`), `mbstring`, `openssl`, `gd`, `fileinfo`, `zip`
- Composer 2.x
- Node.js 20+ et npm

### Étapes d'installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/AnouarEssabiri/ReservationFaculte_agile.git
cd ReservationFaculte_agile

# 2. Installer les dépendances PHP et JavaScript
composer install
npm install

# 3. Configurer l'environnement
cp .env.example .env
php artisan key:generate
```

### Configuration de la base de données

Par défaut, `.env.example` utilise SQLite pour un démarrage immédiat :

```bash
# Créer le fichier SQLite (si absent)
touch database/database.sqlite

# Exécuter les migrations et le seeder des salles
php artisan migrate --seed
```

Pour utiliser MySQL, mettez à jour `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` et `DB_PASSWORD` dans votre fichier `.env` local (jamais versionné).

### Comptes de démonstration et création d'administrateur

Aucun mot de passe personnel ou secret de production n'est stocké dans le dépôt.

1. **Créer un administrateur de manière interactive (recommandé)** :
   ```bash
   php artisan app:create-admin
   ```
2. **Charger des données de démonstration locales (salles + comptes démo + réservations d'exemple)** :
   ```bash
   # Optionnel : définir DEMO_SEED_PASSWORD dans .env avant d'exécuter
   php artisan db:seed --class=DemoDataSeeder
   ```
   Comptes locaux créés par `DemoDataSeeder` :
   - Administrateur : `admin.demo@reservationfaculte.local` (rôle : `admin`)
   - Enseignant 1 : `prof.informatique@reservationfaculte.local` (rôle : `user`)
   - Enseignant 2 : `prof.physique@reservationfaculte.local` (rôle : `user`)
   - Mot de passe local : valeur de `DEMO_SEED_PASSWORD` dans `.env` (ou mot de passe temporaire local défini dans `DemoDataSeeder.php`, à modifier immédiatement).

---

## 4. Lancement de l'application

```bash
# Compiler les assets frontend pour la production
npm run build

# Lancer le serveur Laravel
php artisan serve
```

En mode développement (serveur Laravel + Vite HMR) :

```bash
composer run dev
```

---

## 5. Tests Automatisés et Vérification Qualité

```bash
# Exécuter toute la suite PHPUnit (Feature + Unit)
php artisan test

# Vérifier le typage TypeScript
npm run typecheck

# Vérifier le build de production Vite
npm run build
```

Couverture des tests automatisés :
- `AuthenticationAndAuthorizationTest` : connexion, inscription, profil, isolation RBAC admin/enseignant.
- `RoomManagementTest` : CRUD salles/laboratoires, validation, activation/désactivation.
- `AvailabilitySearchTest` : calcul dynamique des disponibilités et filtres multicritères.
- `ReservationWorkflowTest` : soumission, statut `Pending`, approbation, refus, annulation, prévention des chevauchements.
- `PlanningAndPdfExportTest` : vues planning (jour/semaine/mois), filtre par équipement, suppression sécurisée de salle, export PDF valide (`application/pdf`).
- `ReservationIntervalTest` : tests unitaires de chevauchement d'intervalles horaires.

---

## 6. Structure du Projet

```text
app/
├── Console/Commands/CreateAdminCommand.php
├── Enums/ (ReservationStatus, RoomType, UserRole)
├── Http/
│   ├── Controllers/
│   │   ├── Admin/ (AdminDashboardController, ReservationController, RoomController)
│   │   ├── Auth/
│   │   ├── DashboardController.php
│   │   ├── PlanningController.php        # Planning Jour/Semaine/Mois + Export PDF
│   │   ├── ProfileController.php
│   │   ├── ReservationController.php
│   │   └── SpaceController.php
│   ├── Middleware/EnsureUserIsAdmin.php
│   └── Requests/
├── Models/ (Reservation, Room, User)
├── Policies/ (ReservationPolicy, RoomPolicy)
└── Services/ReservationService.php       # Verrous + Transactions anti-chevauchement
database/
├── factories/
├── migrations/
└── seeders/ (DatabaseSeeder, RoomSeeder, DemoDataSeeder)
resources/
├── js/
│   ├── Components/
│   ├── Layouts/
│   └── Pages/ (Admin/, Auth/, Planning/, Profile/, Reservations/, Spaces/)
└── views/pdf/planning.blade.php          # Modèle PDF officiel (affichage hall)
tests/
├── Feature/
└── Unit/
```
