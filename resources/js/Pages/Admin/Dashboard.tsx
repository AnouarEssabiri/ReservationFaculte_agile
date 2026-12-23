import { ReservationStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { ReservationItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Ban,
    Building2,
    CheckCircle2,
    Clock,
    FlaskConical,
    Plus,
    School,
    XCircle,
} from 'lucide-react';

interface AdminDashboardProps {
    stats: {
        total_rooms: number;
        total_laboratories: number;
        available_spaces: number;
        inactive_spaces: number;
        pending_reservations: number;
        approved_reservations: number;
        rejected_reservations: number;
        canceled_reservations: number;
    };
    recentReservations: ReservationItem[];
}

export default function AdminDashboard({ stats, recentReservations }: AdminDashboardProps) {
    const kpiCards = [
        {
            label: 'Total des salles',
            value: stats.total_rooms,
            sub: 'Salles & amphithéâtres',
            icon: School,
            color: 'text-sky-600 bg-sky-50',
        },
        {
            label: 'Total des laboratoires',
            value: stats.total_laboratories,
            sub: 'Laboratoires spécialisés',
            icon: FlaskConical,
            color: 'text-indigo-600 bg-indigo-50',
        },
        {
            label: 'Espaces disponibles',
            value: stats.available_spaces,
            sub: `${stats.inactive_spaces} désactivé(s)`,
            icon: Building2,
            color: 'text-emerald-600 bg-emerald-50',
        },
        {
            label: 'Demandes en attente',
            value: stats.pending_reservations,
            sub: 'À traiter par l\'admin',
            icon: Clock,
            color: 'text-amber-600 bg-amber-50',
        },
        {
            label: 'Réservations approuvées',
            value: stats.approved_reservations,
            sub: 'Créneaux confirmés',
            icon: CheckCircle2,
            color: 'text-emerald-600 bg-emerald-50',
        },
        {
            label: 'Réservations refusées',
            value: stats.rejected_reservations,
            sub: 'Créneaux libérés',
            icon: XCircle,
            color: 'text-rose-600 bg-rose-50',
        },
        {
            label: 'Réservations annulées',
            value: stats.canceled_reservations,
            sub: 'Annulées par les usagers',
            icon: Ban,
            color: 'text-slate-600 bg-slate-100',
        },
    ];

    return (
        <AppLayout
            title="Tableau de bord d'administration"
            subtitle="Vue synthétique des salles, laboratoires et demandes de réservation."
            actions={
                <div className="flex items-center gap-2">
                    <Link
                        href={route('admin.spaces.create')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
                    >
                        <Plus className="h-4 w-4" />
                        Nouvel espace
                    </Link>
                </div>
            }
        >
            <Head title="Administration — Tableau de bord" />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {kpiCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-500">
                                    {card.label}
                                </span>
                                <span className={`rounded-xl p-2 ${card.color}`}>
                                    <Icon className="h-4 w-4" />
                                </span>
                            </div>
                            <p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p>
                            <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
                        </div>
                    );
                })}
            </div>

            <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Activité récente des réservations
                        </h2>
                        <p className="text-xs text-slate-500">
                            Les 10 dernières demandes enregistrées sur la plateforme.
                        </p>
                    </div>
                    <Link
                        href={route('admin.reservations.index')}
                        className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-500"
                    >
                        Gérer toutes les demandes
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

                {recentReservations.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                        Aucune demande de réservation enregistrée pour le moment.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3">Demandeur</th>
                                    <th className="px-6 py-3">Espace</th>
                                    <th className="px-6 py-3">Créneau</th>
                                    <th className="px-6 py-3">Statut</th>
                                    <th className="px-6 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentReservations.map((res) => (
                                    <tr key={res.id} className="hover:bg-slate-50/70">
                                        <td className="px-6 py-3.5">
                                            <p className="font-semibold text-slate-900">
                                                {res.user?.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {res.user?.email}
                                            </p>
                                        </td>
                                        <td className="px-6 py-3.5">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-slate-900">
                                                    {res.room.name}
                                                </span>
                                                <RoomTypeBadge
                                                    type={res.room.type}
                                                    label={res.room.type_label}
                                                />
                                            </div>
                                            <p className="text-xs text-slate-500">
                                                {res.room.code} • {res.room.building}
                                            </p>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-3.5 text-slate-700">
                                            <p className="font-medium">{res.reservation_date}</p>
                                            <p className="text-xs text-slate-500">
                                                {res.start_time} – {res.end_time}
                                            </p>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-3.5">
                                            <ReservationStatusBadge
                                                status={res.status}
                                                label={res.status_label}
                                            />
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-3.5 text-right">
                                            <Link
                                                href={route('admin.reservations.show', res.id)}
                                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                            >
                                                Examiner
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </AppLayout>
    );
}
