import { RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { RoomItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    Building2,
    CalendarCheck2,
    CheckCircle2,
    MapPin,
    RotateCcw,
    Search,
    Users,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface SpacesIndexProps {
    spaces: RoomItem[];
    buildings: string[];
    availableEquipment: string[];
    filters: {
        search: string;
        type: string;
        building: string;
        equipment: string;
        min_capacity: string;
        reservation_date: string;
        start_time: string;
        end_time: string;
    };
    availabilityChecked: boolean;
    timeRangeError: string | null;
    today: string;
}

export default function SpacesIndex({
    spaces,
    buildings,
    availableEquipment,
    filters,
    availabilityChecked,
    timeRangeError,
    today,
}: SpacesIndexProps) {
    const [form, setForm] = useState(filters);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('spaces.index'), form, { preserveState: true, replace: true });
    };

    const handleReset = () => {
        const empty = {
            search: '',
            type: '',
            building: '',
            equipment: '',
            min_capacity: '',
            reservation_date: '',
            start_time: '',
            end_time: '',
        };
        setForm(empty);
        router.get(route('spaces.index'));
    };

    const buildSpaceLink = (roomId: number) => {
        const params: Record<string, string | number> = { room: roomId };
        if (form.reservation_date) params.date = form.reservation_date;
        if (form.start_time) params.start_time = form.start_time;
        if (form.end_time) params.end_time = form.end_time;
        return route('spaces.show', params);
    };

    return (
        <AppLayout
            title="Recherche de disponibilités"
            subtitle="Filtrez les salles et laboratoires actifs selon vos critères et votre créneau horaire."
        >
            <Head title="Rechercher un espace" />

            <form
                onSubmit={handleSearch}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-600">
                            Recherche (nom, code, description)
                        </label>
                        <div className="relative mt-1">
                            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                value={form.search}
                                onChange={(e) => setForm({ ...form, search: e.target.value })}
                                placeholder="Ex. Amphithéâtre, Informatique, Vidéoprojecteur..."
                                className="block w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-600">Type d&apos;espace</label>
                        <select
                            value={form.type}
                            onChange={(e) => setForm({ ...form, type: e.target.value })}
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
                            value={form.building}
                            onChange={(e) => setForm({ ...form, building: e.target.value })}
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
                        <label className="block text-xs font-medium text-slate-600">Équipement</label>
                        <select
                            value={form.equipment}
                            onChange={(e) => setForm({ ...form, equipment: e.target.value })}
                            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        >
                            <option value="">Tous les équipements</option>
                            {availableEquipment.map((eq) => (
                                <option key={eq} value={eq}>
                                    {eq}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-600">
                            Capacité minimale
                        </label>
                        <input
                            type="number"
                            min={1}
                            value={form.min_capacity}
                            onChange={(e) => setForm({ ...form, min_capacity: e.target.value })}
                            placeholder="Ex. 30"
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-600">
                            Date de réservation
                        </label>
                        <input
                            type="date"
                            min={today}
                            value={form.reservation_date}
                            onChange={(e) => setForm({ ...form, reservation_date: e.target.value })}
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-600">Heure de début</label>
                        <input
                            type="time"
                            value={form.start_time}
                            onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-600">Heure de fin</label>
                        <input
                            type="time"
                            value={form.end_time}
                            onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>
                </div>

                {timeRangeError && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        {timeRangeError}
                    </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div className="text-sm text-slate-600">
                        <span className="font-semibold text-slate-900">{spaces.length}</span>{' '}
                        {spaces.length > 1 ? 'espaces trouvés' : 'espace trouvé'}
                        {availabilityChecked && (
                            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Libres le {filters.reservation_date} de {filters.start_time} à{' '}
                                {filters.end_time}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleReset}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Réinitialiser
                        </button>
                        <button
                            type="submit"
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
                        >
                            <Search className="h-4 w-4" />
                            Rechercher
                        </button>
                    </div>
                </div>
            </form>

            {spaces.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <Building2 className="mx-auto h-12 w-12 text-slate-300" />
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                        Aucun espace disponible ne correspond à vos critères
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Essayez d&apos;ajuster l&apos;horaire, le bâtiment ou la capacité minimale.
                    </p>
                </div>
            ) : (
                <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {spaces.map((space) => (
                        <div
                            key={space.id}
                            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                            {space.code}
                                        </span>
                                        <h3 className="mt-0.5 text-base font-bold text-slate-900">
                                            {space.name}
                                        </h3>
                                    </div>
                                    <RoomTypeBadge type={space.type} label={space.type_label} />
                                </div>

                                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                                    <p className="flex items-center gap-2">
                                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                                        {space.building}
                                        {space.floor ? ` — ${space.floor}` : ''}
                                        {space.location ? ` (${space.location})` : ''}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <Users className="h-3.5 w-3.5 text-slate-400" />
                                        Capacité : <strong className="text-slate-800">{space.capacity} places</strong>
                                    </p>
                                </div>

                                {space.description && (
                                    <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                                        {space.description}
                                    </p>
                                )}

                                {space.equipment.length > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-1.5">
                                        {space.equipment.slice(0, 4).map((item) => (
                                            <span
                                                key={item}
                                                className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                                            >
                                                {item}
                                            </span>
                                        ))}
                                        {space.equipment.length > 4 && (
                                            <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                                                +{space.equipment.length - 4}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="mt-5 border-t border-slate-100 pt-4">
                                <Link
                                    href={buildSpaceLink(space.id)}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                >
                                    <CalendarCheck2 className="h-4 w-4" />
                                    Voir et réserver
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </AppLayout>
    );
}
