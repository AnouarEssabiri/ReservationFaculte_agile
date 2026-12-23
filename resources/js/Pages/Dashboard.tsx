import { ReservationStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { ReservationItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    Calendar,
    CalendarCheck2,
    CheckCircle2,
    Clock,
    FlaskConical,
    Search,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface DashboardProps {
    stats: {
        total_reservations: number;
        pending: number;
        approved: number;
        rejected: number;
        canceled: number;
        active_rooms: number;
        active_labs: number;
    };
    upcomingReservations: ReservationItem[];
    buildings: string[];
    today: string;
}

export default function Dashboard({ stats, upcomingReservations, buildings, today }: DashboardProps) {
    const [quickSearch, setQuickSearch] = useState({
        type: '',
        building: '',
        reservation_date: today,
        start_time: '09:00',
        end_time: '11:00',
    });

    const handleQuickSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('spaces.index'), quickSearch);
    };

    return (
        <AppLayout
            title="Tableau de bord"
            subtitle="Recherchez une salle ou un laboratoire libre et suivez vos réservations."
            actions={
                <Link
                    href={route('spaces.index')}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
                >
                    <Search className="h-4 w-4" />
                    Réserver un espace
                </Link>
            }
        >
            <Head title="Tableau de bord" />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            En attente
                        </span>
                        <Clock className="h-5 w-5 text-amber-500" />
                    </div>
                    <p className="mt-2 text-3xl font-bold text-slate-900">{stats.pending}</p>
                    <p className="mt-1 text-xs text-slate-500">Demandes en cours d&apos;examen</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Approuvées
                        </span>
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    </div>
                    <p className="mt-2 text-3xl font-bold text-slate-900">{stats.approved}</p>
                    <p className="mt-1 text-xs text-slate-500">Réservations confirmées</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Salles actives
                        </span>
                        <Building2 className="h-5 w-5 text-sky-500" />
                    </div>
                    <p className="mt-2 text-3xl font-bold text-slate-900">{stats.active_rooms}</p>
                    <p className="mt-1 text-xs text-slate-500">Salles & amphithéâtres ouverts</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Laboratoires actifs
                        </span>
                        <FlaskConical className="h-5 w-5 text-indigo-500" />
                    </div>
                    <p className="mt-2 text-3xl font-bold text-slate-900">{stats.active_labs}</p>
                    <p className="mt-1 text-xs text-slate-500">Laboratoires disponibles</p>
                </div>
            </div>

            {/* Quick availability search */}
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="mb-4">
                    <h2 className="text-base font-semibold text-slate-900">
                        Recherche rapide de disponibilité
                    </h2>
                    <p className="text-sm text-slate-500">
                        Trouvez immédiatement les salles et laboratoires libres sur votre créneau.
                    </p>
                </div>
                <form onSubmit={handleQuickSearch} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                    <div>
                        <label className="block text-xs font-medium text-slate-600">Type</label>
                        <select
                            value={quickSearch.type}
                            onChange={(e) => setQuickSearch({ ...quickSearch, type: e.target.value })}
                            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        >
                            <option value="">Tous les types</option>
                            <option value="room">Salle</option>
                            <option value="laboratory">Laboratoire</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600">Bâtiment</label>
                        <select
                            value={quickSearch.building}
                            onChange={(e) => setQuickSearch({ ...quickSearch, building: e.target.value })}
                            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        >
                            <option value="">Tous les bâtiments</option>
                            {buildings.map((b) => (
                                <option key={b} value={b}>
                                    {b}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600">Date</label>
                        <input
                            type="date"
                            min={today}
                            value={quickSearch.reservation_date}
                            onChange={(e) =>
                                setQuickSearch({ ...quickSearch, reservation_date: e.target.value })
                            }
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600">Début</label>
                        <input
                            type="time"
                            value={quickSearch.start_time}
                            onChange={(e) => setQuickSearch({ ...quickSearch, start_time: e.target.value })}
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600">Fin</label>
                        <input
                            type="time"
                            value={quickSearch.end_time}
                            onChange={(e) => setQuickSearch({ ...quickSearch, end_time: e.target.value })}
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>
                    <div className="flex items-end">
                        <button
                            type="submit"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
                        >
                            <Search className="h-4 w-4" />
                            Vérifier
                        </button>
                    </div>
                </form>
            </section>

            {/* Upcoming reservations */}
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Mes prochaines réservations
                        </h2>
                        <p className="text-sm text-slate-500">
                            Vos créneaux à venir en attente ou approuvés.
                        </p>
                    </div>
                    <Link
                        href={route('reservations.index')}
                        className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-500"
                    >
                        Tout voir
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

                {upcomingReservations.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                        <CalendarCheck2 className="mx-auto h-10 w-10 text-slate-400" />
                        <p className="mt-3 text-sm font-semibold text-slate-800">
                            Aucune réservation à venir
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Parcourez les salles et laboratoires disponibles pour effectuer votre première
                            demande.
                        </p>
                        <Link
                            href={route('spaces.index')}
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                            Rechercher un espace libre
                        </Link>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {upcomingReservations.map((res) => (
                            <div
                                key={res.id}
                                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                            >
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-semibold text-slate-900">{res.room.name}</span>
                                        <span className="text-xs text-slate-400">({res.room.code})</span>
                                        <RoomTypeBadge type={res.room.type} label={res.room.type_label} />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                        <span className="inline-flex items-center gap-1">
                                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                            {res.reservation_date}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                                            {res.start_time} – {res.end_time}
                                        </span>
                                        <span>{res.room.building}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <ReservationStatusBadge status={res.status} label={res.status_label} />
                                    <Link
                                        href={route('reservations.show', res.id)}
                                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        Détails
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </AppLayout>
    );
}
