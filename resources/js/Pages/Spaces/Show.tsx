import { ReservationStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { ReservationStatus, RoomItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    Loader2,
    MapPin,
    Users,
    Wrench,
} from 'lucide-react';
import { FormEvent } from 'react';

interface OccupiedSlot {
    id: number;
    start_time: string;
    end_time: string;
    status: ReservationStatus;
    status_label: string;
}

interface SpaceShowProps {
    space: RoomItem;
    selectedDate: string;
    prefillStart: string;
    prefillEnd: string;
    occupiedSlots: OccupiedSlot[];
    today: string;
}

export default function SpaceShow({
    space,
    selectedDate,
    prefillStart,
    prefillEnd,
    occupiedSlots,
    today,
}: SpaceShowProps) {
    const { data, setData, post, processing, errors } = useForm({
        room_id: space.id,
        reservation_date: selectedDate,
        start_time: prefillStart,
        end_time: prefillEnd,
        reason: '',
    });

    const handleDateChange = (newDate: string) => {
        setData('reservation_date', newDate);
        router.get(
            route('spaces.show', {
                room: space.id,
                date: newDate,
                start_time: data.start_time,
                end_time: data.end_time,
            }),
            {},
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('reservations.store'));
    };

    return (
        <AppLayout
            title={space.name}
            subtitle={`${space.code} — ${space.building}`}
            actions={
                <Link
                    href={route('spaces.index')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Retour aux espaces
                </Link>
            }
        >
            <Head title={space.name} />

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Left details + day schedule */}
                <div className="space-y-6 lg:col-span-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <RoomTypeBadge type={space.type} label={space.type_label} />
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                Code : {space.code}
                            </span>
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-slate-700">
                            {space.description || 'Aucune description complémentaire fournie.'}
                        </p>

                        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                            <div className="flex items-start gap-3">
                                <MapPin className="mt-0.5 h-5 w-5 text-indigo-500" />
                                <div>
                                    <p className="text-xs font-medium text-slate-500">Localisation</p>
                                    <p className="text-sm font-semibold text-slate-900">
                                        {space.building}
                                        {space.floor ? `, ${space.floor}` : ''}
                                    </p>
                                    {space.location && (
                                        <p className="text-xs text-slate-600">{space.location}</p>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Users className="mt-0.5 h-5 w-5 text-indigo-500" />
                                <div>
                                    <p className="text-xs font-medium text-slate-500">Capacité d&apos;accueil</p>
                                    <p className="text-sm font-semibold text-slate-900">
                                        {space.capacity} personnes
                                    </p>
                                </div>
                            </div>
                        </div>

                        {space.equipment.length > 0 && (
                            <div className="mt-5 border-t border-slate-100 pt-5">
                                <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    <Wrench className="h-4 w-4" />
                                    Équipements disponibles
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {space.equipment.map((eq) => (
                                        <span
                                            key={eq}
                                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                                        >
                                            {eq}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Occupied slots for selected date */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <div className="mb-4 flex items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900">
                                    Créneaux déjà occupés le {data.reservation_date}
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Les créneaux adjacents (ex. 09:00–10:00 puis 10:00–11:00) sont autorisés.
                                </p>
                            </div>
                            <Calendar className="h-5 w-5 text-slate-400" />
                        </div>

                        {occupiedSlots.length === 0 ? (
                            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                                <span>
                                    Aucun créneau bloquant pour cette journée. Cet espace est entièrement libre !
                                </span>
                            </div>
                        ) : (
                            <div className="space-y-2.5">
                                {occupiedSlots.map((slot) => (
                                    <div
                                        key={slot.id}
                                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                                    >
                                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                                            <Clock className="h-4 w-4 text-slate-400" />
                                            {slot.start_time} – {slot.end_time}
                                        </span>
                                        <ReservationStatusBadge
                                            status={slot.status}
                                            label={slot.status_label}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right reservation form */}
                <div>
                    <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-bold text-slate-900">
                            Demander une réservation
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Votre demande sera enregistrée avec le statut « En attente » et soumise à
                            l&apos;administration.
                        </p>

                        <form onSubmit={submit} className="mt-5 space-y-4">
                            <div>
                                <label
                                    htmlFor="reservation_date"
                                    className="block text-sm font-medium text-slate-700"
                                >
                                    Date de réservation
                                </label>
                                <input
                                    id="reservation_date"
                                    type="date"
                                    min={today}
                                    value={data.reservation_date}
                                    onChange={(e) => handleDateChange(e.target.value)}
                                    required
                                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                />
                                {errors.reservation_date && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.reservation_date}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label
                                        htmlFor="start_time"
                                        className="block text-sm font-medium text-slate-700"
                                    >
                                        Début
                                    </label>
                                    <input
                                        id="start_time"
                                        type="time"
                                        value={data.start_time}
                                        onChange={(e) => setData('start_time', e.target.value)}
                                        required
                                        className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="end_time"
                                        className="block text-sm font-medium text-slate-700"
                                    >
                                        Fin
                                    </label>
                                    <input
                                        id="end_time"
                                        type="time"
                                        value={data.end_time}
                                        onChange={(e) => setData('end_time', e.target.value)}
                                        required
                                        className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                    />
                                </div>
                            </div>
                            {errors.start_time && (
                                <p className="text-xs text-rose-600">{errors.start_time}</p>
                            )}
                            {errors.end_time && (
                                <p className="text-xs text-rose-600">{errors.end_time}</p>
                            )}
                            {errors.room_id && (
                                <p className="text-xs text-rose-600">{errors.room_id}</p>
                            )}

                            <div>
                                <label
                                    htmlFor="reason"
                                    className="block text-sm font-medium text-slate-700"
                                >
                                    Motif de la réservation
                                </label>
                                <textarea
                                    id="reason"
                                    rows={4}
                                    value={data.reason}
                                    onChange={(e) => setData('reason', e.target.value)}
                                    required
                                    placeholder="Précisez l'objet (cours, TP, soutenance, réunion de projet...)"
                                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                />
                                {errors.reason && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.reason}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
                            >
                                {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                                Soumettre la demande
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
