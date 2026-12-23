import { ReservationStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { PageProps, ReservationStatus, RoomType } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Building2,
    Calendar,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock,
    Download,
    Filter,
    RotateCcw,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

interface PlanningReservation {
    id: number;
    reservation_date: string;
    start_time: string;
    end_time: string;
    reason: string;
    status: ReservationStatus;
    status_label: string;
    is_owner: boolean;
    can_view_detail: boolean;
    user: {
        id: number;
        name: string;
        department: string | null;
    };
    room: {
        id: number;
        name: string;
        code: string;
        type: RoomType;
        type_label: string;
        building: string;
        floor: string | null;
        capacity: number;
    };
}

interface PlanningRoomOption {
    id: number;
    name: string;
    code: string;
    building: string;
    type: RoomType;
    type_label: string;
}

interface PlanningProps {
    view: 'day' | 'week' | 'month';
    date: string;
    periodStart: string;
    periodEnd: string;
    periodLabel: string;
    prevDate: string;
    nextDate: string;
    today: string;
    reservations: PlanningReservation[];
    stats: {
        total: number;
        approved: number;
        pending: number;
        rejected: number;
        canceled: number;
    };
    rooms: PlanningRoomOption[];
    buildings: string[];
    filters: {
        room_id: string;
        building: string;
        type: string;
        status: string;
    };
}

const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function parseIsoDate(iso: string): Date {
    const [year, month, day] = iso.split('-').map(Number);
    return new Date(year, month - 1, day);
}

function formatIsoDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export default function PlanningIndex({
    view,
    date,
    periodStart,
    periodEnd,
    periodLabel,
    prevDate,
    nextDate,
    today,
    reservations,
    stats,
    rooms,
    buildings,
    filters,
}: PlanningProps) {
    const { auth } = usePage<PageProps>().props;
    const isAdmin = Boolean(auth.user?.is_admin);
    const [form, setForm] = useState(filters);

    const navigate = (overrides: Record<string, string>) => {
        const params: Record<string, string> = {
            view,
            date,
            ...form,
            ...overrides,
        };
        Object.keys(params).forEach((k) => {
            if (!params[k]) delete params[k];
        });
        router.get(route('planning.index'), params, { preserveState: true, replace: true });
    };

    const handleFilterSubmit = (e: FormEvent) => {
        e.preventDefault();
        navigate({});
    };

    const handleReset = () => {
        const empty = { room_id: '', building: '', type: '', status: '' };
        setForm(empty);
        router.get(route('planning.index'), { view, date });
    };

    const pdfExportUrl = useMemo(() => {
        const params: Record<string, string> = { view, date };
        if (filters.room_id) params.room_id = filters.room_id;
        if (filters.building) params.building = filters.building;
        if (filters.type) params.type = filters.type;
        if (filters.status) params.status = filters.status;
        return route('planning.export-pdf', params);
    }, [view, date, filters]);

    const reservationsByDate = useMemo(() => {
        const map: Record<string, PlanningReservation[]> = {};
        for (const r of reservations) {
            if (!map[r.reservation_date]) map[r.reservation_date] = [];
            map[r.reservation_date].push(r);
        }
        return map;
    }, [reservations]);

    const weekDays = useMemo(() => {
        if (view !== 'week') return [];
        const start = parseIsoDate(periodStart);
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            return {
                iso: formatIsoDate(d),
                dayName: WEEKDAY_LABELS[i],
                dayNum: d.getDate(),
                monthShort: d.toLocaleDateString('fr-FR', { month: 'short' }),
            };
        });
    }, [view, periodStart]);

    const monthCells = useMemo(() => {
        if (view !== 'month') return [];
        const start = parseIsoDate(periodStart);
        const end = parseIsoDate(periodEnd);
        const firstWeekday = (start.getDay() + 6) % 7; // Monday = 0
        const cells: Array<{ iso: string; dayNum: number; inMonth: boolean }> = [];

        for (let i = firstWeekday - 1; i >= 0; i--) {
            const d = new Date(start);
            d.setDate(start.getDate() - (i + 1));
            cells.push({ iso: formatIsoDate(d), dayNum: d.getDate(), inMonth: false });
        }
        for (let day = 1; day <= end.getDate(); day++) {
            const d = new Date(start.getFullYear(), start.getMonth(), day);
            cells.push({ iso: formatIsoDate(d), dayNum: day, inMonth: true });
        }
        while (cells.length % 7 !== 0) {
            const last = parseIsoDate(cells[cells.length - 1].iso);
            last.setDate(last.getDate() + 1);
            cells.push({ iso: formatIsoDate(last), dayNum: last.getDate(), inMonth: false });
        }
        return cells;
    }, [view, periodStart, periodEnd]);

    const reservationsByRoomForDay = useMemo(() => {
        if (view !== 'day') return [];
        const map = new Map<number, { room: PlanningReservation['room']; items: PlanningReservation[] }>();
        for (const r of reservations) {
            if (!map.has(r.room.id)) {
                map.set(r.room.id, { room: r.room, items: [] });
            }
            map.get(r.room.id)!.items.push(r);
        }
        return Array.from(map.values());
    }, [view, reservations]);

    const detailHref = (r: PlanningReservation) => {
        if (!r.can_view_detail) return route('spaces.show', { room: r.room.id, date: r.reservation_date });
        return isAdmin ? route('admin.reservations.show', r.id) : route('reservations.show', r.id);
    };

    const statusPillBorder = (status: ReservationStatus) => {
        switch (status) {
            case 'approved':
                return 'border-l-emerald-500 bg-emerald-50/70 hover:bg-emerald-50';
            case 'pending':
                return 'border-l-amber-500 bg-amber-50/70 hover:bg-amber-50';
            case 'rejected':
                return 'border-l-rose-500 bg-rose-50/70 hover:bg-rose-50';
            default:
                return 'border-l-slate-400 bg-slate-50 hover:bg-slate-100';
        }
    };

    return (
        <AppLayout
            title="Planning des réservations"
            subtitle="Consultez l'occupation des salles et laboratoires par jour, semaine ou mois et exportez le planning officiel en PDF."
            actions={
                <a
                    href={pdfExportUrl}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                >
                    <Download className="h-4 w-4" />
                    Exporter en PDF
                </a>
            }
        >
            <Head title="Planning des réservations" />

            {/* Summary KPIs */}
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-medium text-slate-500">Total sur la période</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{stats.total}</p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-xs">
                    <p className="text-xs font-medium text-emerald-700">Approuvées</p>
                    <p className="mt-1 text-2xl font-bold text-emerald-800">{stats.approved}</p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-xs">
                    <p className="text-xs font-medium text-amber-700">En attente</p>
                    <p className="mt-1 text-2xl font-bold text-amber-800">{stats.pending}</p>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 shadow-xs">
                    <p className="text-xs font-medium text-rose-700">Refusées</p>
                    <p className="mt-1 text-2xl font-bold text-rose-800">{stats.rejected}</p>
                </div>
            </div>

            {/* Navigation & View Switcher */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => navigate({ date: prevDate })}
                        className="rounded-xl border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50"
                        aria-label="Période précédente"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate({ date: today })}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Aujourd&apos;hui
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate({ date: nextDate })}
                        className="rounded-xl border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50"
                        aria-label="Période suivante"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                    <span className="ml-2 text-sm font-bold capitalize text-slate-900 sm:text-base">
                        {periodLabel}
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => e.target.value && navigate({ date: e.target.value })}
                        className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                        {(['day', 'week', 'month'] as const).map((v) => (
                            <button
                                key={v}
                                type="button"
                                onClick={() => navigate({ view: v })}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                    view === v
                                        ? 'bg-white text-indigo-700 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                {v === 'day' ? 'Jour' : v === 'week' ? 'Semaine' : 'Mois'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Filters */}
            <form
                onSubmit={handleFilterSubmit}
                className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5"
            >
                <select
                    value={form.room_id}
                    onChange={(e) => setForm({ ...form, room_id: e.target.value })}
                    className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                    <option value="">Toutes les salles & labos</option>
                    {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                            {r.code} — {r.name}
                        </option>
                    ))}
                </select>

                <select
                    value={form.building}
                    onChange={(e) => setForm({ ...form, building: e.target.value })}
                    className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                    <option value="">Tous les bâtiments</option>
                    {buildings.map((b) => (
                        <option key={b} value={b}>
                            {b}
                        </option>
                    ))}
                </select>

                <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                    <option value="">Tous les types</option>
                    <option value="room">Salle</option>
                    <option value="laboratory">Laboratoire</option>
                </select>

                <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                    <option value="">Tous les statuts</option>
                    <option value="approved">Approuvée</option>
                    <option value="pending">En attente</option>
                    <option value="rejected">Refusée</option>
                    <option value="canceled">Annulée</option>
                </select>

                <div className="flex items-center gap-2">
                    <button
                        type="submit"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        <Filter className="h-4 w-4" />
                        Filtrer
                    </button>
                    <button
                        type="button"
                        onClick={handleReset}
                        className="rounded-xl border border-slate-300 p-2 text-slate-600 hover:bg-slate-50"
                        title="Réinitialiser les filtres"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </button>
                </div>
            </form>

            {/* DAY VIEW (Room-based) */}
            {view === 'day' && (
                <div className="space-y-4">
                    {reservationsByRoomForDay.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                            <CalendarDays className="mx-auto h-12 w-12 text-slate-300" />
                            <h3 className="mt-4 text-base font-semibold text-slate-900">
                                Aucune réservation pour cette journée
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Toutes les salles filtrées sont libres sur cette date.
                            </p>
                        </div>
                    ) : (
                        reservationsByRoomForDay.map(({ room, items }) => (
                            <div
                                key={room.id}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="h-4 w-4 text-indigo-600" />
                                        <span className="text-xs font-bold uppercase text-indigo-600">
                                            {room.code}
                                        </span>
                                        <span className="font-semibold text-slate-900">{room.name}</span>
                                        <RoomTypeBadge type={room.type} label={room.type_label} />
                                    </div>
                                    <span className="text-xs text-slate-500">
                                        {room.building}
                                        {room.floor ? ` — ${room.floor}` : ''} ({room.capacity} places)
                                    </span>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {items.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={detailHref(item)}
                                            className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50"
                                        >
                                            <div className="flex items-center gap-4">
                                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
                                                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                                                    {item.start_time} – {item.end_time}
                                                </span>
                                                <div>
                                                    <p className="text-sm font-medium text-slate-900">
                                                        {item.reason}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {item.user.name}
                                                        {item.user.department ? ` • ${item.user.department}` : ''}
                                                    </p>
                                                </div>
                                            </div>
                                            <ReservationStatusBadge
                                                status={item.status}
                                                label={item.status_label}
                                            />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* WEEK VIEW */}
            {view === 'week' && (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">
                    {weekDays.map((day) => {
                        const dayItems = reservationsByDate[day.iso] ?? [];
                        const isToday = day.iso === today;
                        return (
                            <div
                                key={day.iso}
                                className={`flex min-h-[260px] flex-col rounded-2xl border bg-white shadow-xs ${
                                    isToday ? 'border-indigo-400 ring-1 ring-indigo-200' : 'border-slate-200'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => navigate({ view: 'day', date: day.iso })}
                                    className={`flex items-center justify-between border-b px-3 py-2.5 text-left transition ${
                                        isToday
                                            ? 'border-indigo-100 bg-indigo-50 text-indigo-900'
                                            : 'border-slate-100 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                    }`}
                                >
                                    <span className="text-xs font-bold uppercase">{day.dayName}</span>
                                    <span className="text-xs font-semibold">
                                        {day.dayNum} {day.monthShort}
                                    </span>
                                </button>
                                <div className="flex-1 space-y-2 p-2.5">
                                    {dayItems.length === 0 ? (
                                        <p className="py-6 text-center text-xs text-slate-400">Libre</p>
                                    ) : (
                                        dayItems.map((item) => (
                                            <Link
                                                key={item.id}
                                                href={detailHref(item)}
                                                className={`block rounded-xl border-l-4 p-2.5 text-xs transition ${statusPillBorder(item.status)}`}
                                            >
                                                <p className="font-bold text-slate-900">
                                                    {item.start_time} – {item.end_time}
                                                </p>
                                                <p className="mt-0.5 truncate font-semibold text-indigo-700">
                                                    {item.room.code} • {item.room.name}
                                                </p>
                                                <p className="mt-0.5 truncate text-slate-600">
                                                    {item.user.name}
                                                </p>
                                                <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                                    {item.status_label}
                                                </span>
                                            </Link>
                                        ))
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* MONTH VIEW */}
            {view === 'month' && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold uppercase text-slate-500">
                        {WEEKDAY_LABELS.map((label) => (
                            <div key={label} className="py-2.5">
                                {label}
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
                        {monthCells.map((cell) => {
                            const items = reservationsByDate[cell.iso] ?? [];
                            const isToday = cell.iso === today;
                            return (
                                <div
                                    key={cell.iso}
                                    className={`min-h-[110px] p-2 ${
                                        cell.inMonth ? 'bg-white' : 'bg-slate-50/70 text-slate-400'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <button
                                            type="button"
                                            onClick={() => navigate({ view: 'day', date: cell.iso })}
                                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold transition ${
                                                isToday
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'hover:bg-slate-100'
                                            }`}
                                        >
                                            {cell.dayNum}
                                        </button>
                                        {items.length > 0 && (
                                            <span className="rounded-full bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                                {items.length}
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-1.5 space-y-1">
                                        {items.slice(0, 3).map((item) => (
                                            <Link
                                                key={item.id}
                                                href={detailHref(item)}
                                                className={`block truncate rounded-md border-l-2 px-1.5 py-0.5 text-[11px] font-medium ${statusPillBorder(item.status)}`}
                                            >
                                                {item.start_time} {item.room.code}
                                            </Link>
                                        ))}
                                        {items.length > 3 && (
                                            <button
                                                type="button"
                                                onClick={() => navigate({ view: 'day', date: cell.iso })}
                                                className="text-[10px] font-semibold text-indigo-600 hover:underline"
                                            >
                                                +{items.length - 3} autres
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Legend */}
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Légende :
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Approuvée
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                    En attente
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    Refusée
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                    Annulée
                </span>
            </div>
        </AppLayout>
    );
}
