<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Planning des réservations — ReservationFaculte</title>
    <style>
        @page {
            margin: 16mm 14mm 18mm 14mm;
        }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 10px;
            color: #1e293b;
            line-height: 1.4;
        }
        .header {
            border-bottom: 2px solid #312e81;
            padding-bottom: 10px;
            margin-bottom: 14px;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
        }
        .header-table td {
            vertical-align: top;
        }
        .university {
            font-size: 9px;
            text-transform: uppercase;
            letter-spacing: 0.6px;
            color: #4f46e5;
            font-weight: bold;
        }
        .title {
            font-size: 17px;
            font-weight: bold;
            color: #0f172a;
            margin: 3px 0 2px 0;
        }
        .subtitle {
            font-size: 10px;
            color: #475569;
        }
        .meta-box {
            text-align: right;
            font-size: 9px;
            color: #334155;
        }
        .meta-box strong {
            color: #0f172a;
        }
        .summary-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 8px 0;
            margin: 0 -8px 14px -8px;
        }
        .summary-card {
            background-color: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 4px;
            padding: 7px 10px;
            text-align: center;
        }
        .summary-value {
            font-size: 15px;
            font-weight: bold;
            color: #0f172a;
        }
        .summary-label {
            font-size: 8.5px;
            color: #64748b;
            text-transform: uppercase;
        }
        .filters-bar {
            background-color: #eef2ff;
            border: 1px solid #c7d2fe;
            border-radius: 4px;
            padding: 6px 10px;
            margin-bottom: 12px;
            font-size: 9px;
            color: #312e81;
        }
        table.schedule {
            width: 100%;
            border-collapse: collapse;
        }
        table.schedule th {
            background-color: #1e293b;
            color: #ffffff;
            text-align: left;
            padding: 7px 8px;
            font-size: 9px;
            text-transform: uppercase;
            letter-spacing: 0.4px;
        }
        table.schedule td {
            border-bottom: 1px solid #e2e8f0;
            padding: 7px 8px;
            vertical-align: top;
        }
        table.schedule tr:nth-child(even) td {
            background-color: #f8fafc;
        }
        .room-code {
            font-weight: bold;
            color: #312e81;
        }
        .muted {
            color: #64748b;
            font-size: 8.5px;
        }
        .badge {
            display: inline-block;
            padding: 2px 7px;
            border-radius: 10px;
            font-size: 8.5px;
            font-weight: bold;
        }
        .badge-approved {
            background-color: #d1fae5;
            color: #065f46;
            border: 1px solid #a7f3d0;
        }
        .badge-pending {
            background-color: #fef3c7;
            color: #92400e;
            border: 1px solid #fde68a;
        }
        .badge-rejected {
            background-color: #ffe4e6;
            color: #9f1239;
            border: 1px solid #fecdd3;
        }
        .badge-canceled {
            background-color: #e2e8f0;
            color: #334155;
            border: 1px solid #cbd5e1;
        }
        .empty-state {
            text-align: center;
            padding: 24px;
            border: 1px dashed #cbd5e1;
            color: #64748b;
            font-size: 11px;
        }
        .footer {
            position: fixed;
            bottom: -10mm;
            left: 0;
            right: 0;
            border-top: 1px solid #cbd5e1;
            padding-top: 5px;
            font-size: 8px;
            color: #64748b;
        }
        .footer-table {
            width: 100%;
            border-collapse: collapse;
        }
    </style>
</head>
<body>
    <div class="header">
        <table class="header-table">
            <tr>
                <td style="width: 68%;">
                    <div class="university">Université Hassan II de Casablanca — Faculté des Sciences Ben M'Sick (FSBM)</div>
                    <div class="title">Planning des réservations de salles et laboratoires</div>
                    <div class="subtitle">Document officiel destiné à l'affichage dans le hall universitaire — ReservationFaculte</div>
                </td>
                <td style="width: 32%;" class="meta-box">
                    <div><strong>Période :</strong> {{ $periodLabel }}</div>
                    <div><strong>Du :</strong> {{ $periodStart->format('d/m/Y') }} <strong>au</strong> {{ $periodEnd->format('d/m/Y') }}</div>
                    <div><strong>Date d'export :</strong> {{ $exportedAt->format('d/m/Y à H:i') }}</div>
                    @if ($exportedBy)
                        <div><strong>Édité par :</strong> {{ $exportedBy->name }}</div>
                    @endif
                </td>
            </tr>
        </table>
    </div>

    <table class="summary-table">
        <tr>
            <td style="width: 25%;">
                <div class="summary-card">
                    <div class="summary-value">{{ $stats['total'] }}</div>
                    <div class="summary-label">Total affiché</div>
                </div>
            </td>
            <td style="width: 25%;">
                <div class="summary-card">
                    <div class="summary-value" style="color: #065f46;">{{ $stats['approved'] }}</div>
                    <div class="summary-label">Approuvées</div>
                </div>
            </td>
            <td style="width: 25%;">
                <div class="summary-card">
                    <div class="summary-value" style="color: #92400e;">{{ $stats['pending'] }}</div>
                    <div class="summary-label">En attente</div>
                </div>
            </td>
            <td style="width: 25%;">
                <div class="summary-card">
                    <div class="summary-value" style="color: #9f1239;">{{ $stats['rejected'] }}</div>
                    <div class="summary-label">Refusées</div>
                </div>
            </td>
        </tr>
    </table>

    @if ($selectedRoom || $filters['building'] || $filters['type'] || $filters['status'])
        <div class="filters-bar">
            <strong>Filtres appliqués :</strong>
            @if ($selectedRoom)
                Salle : {{ $selectedRoom->code }} — {{ $selectedRoom->name }} |
            @endif
            @if ($filters['building'])
                Bâtiment : {{ $filters['building'] }} |
            @endif
            @if ($filters['type'])
                Type : {{ $filters['type'] === 'laboratory' ? 'Laboratoire' : 'Salle' }} |
            @endif
            @if ($filters['status'])
                Statut : {{ ucfirst($filters['status']) }}
            @endif
        </div>
    @endif

    @if (count($reservations) === 0)
        <div class="empty-state">
            Aucune réservation enregistrée pour cette période et ces critères de filtrage.
        </div>
    @else
        <table class="schedule">
            <thead>
                <tr>
                    <th style="width: 11%;">Date</th>
                    <th style="width: 12%;">Horaire</th>
                    <th style="width: 22%;">Salle / Laboratoire</th>
                    <th style="width: 15%;">Bâtiment</th>
                    <th style="width: 16%;">Demandeur</th>
                    <th style="width: 14%;">Objet</th>
                    <th style="width: 10%;">Statut</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($reservations as $item)
                    <tr>
                        <td><strong>{{ \Carbon\Carbon::parse($item['reservation_date'])->format('d/m/Y') }}</strong></td>
                        <td>{{ $item['start_time'] }} – {{ $item['end_time'] }}</td>
                        <td>
                            <span class="room-code">{{ $item['room']['code'] }}</span> — {{ $item['room']['name'] }}
                            <div class="muted">{{ $item['room']['type_label'] }} ({{ $item['room']['capacity'] }} places)</div>
                        </td>
                        <td>
                            {{ $item['room']['building'] }}
                            @if (!empty($item['room']['floor']))
                                <div class="muted">{{ $item['room']['floor'] }}</div>
                            @endif
                        </td>
                        <td>
                            {{ $item['user']['name'] }}
                            @if (!empty($item['user']['department']))
                                <div class="muted">{{ $item['user']['department'] }}</div>
                            @endif
                        </td>
                        <td>{{ $item['reason'] }}</td>
                        <td>
                            <span class="badge badge-{{ $item['status'] }}">
                                {{ $item['status_label'] }}
                            </span>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    <div class="footer">
        <table class="footer-table">
            <tr>
                <td>ReservationFaculte — Système de gestion des réservations universitaires (FSBM)</td>
                <td style="text-align: right;">Affichage officiel — Généré le {{ $exportedAt->format('d/m/Y à H:i') }}</td>
            </tr>
        </table>
    </div>
</body>
</html>
