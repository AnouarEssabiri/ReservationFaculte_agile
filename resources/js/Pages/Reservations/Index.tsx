import ConfirmModal from '@/Components/ConfirmModal';
import Pagination from '@/Components/Pagination';
import { ReservationStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { Paginated, ReservationItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Calendar, CalendarX2, Clock, Eye, Plus } from 'lucide-react';
import { useState } from 'react';

interface ReservationsIndexProps {
    reservations: Paginated<ReservationItem>;
    filters: {
        status: string;
    };
}

export default function ReservationsIndex({ reservations, filters }: ReservationsIndexProps) {
    const [cancelTarget, setCancelTarget] = useState<ReservationItem | null>(null);
    const [processing, setProcessing] = useState(false);

    const handleFilterStatus = (status: string) => {
        router.get(route('reservations.index'), status ? { status } : {}, {
            preserveState: true,
            replace: true,
        });
    };

    const confirmCancel = () => {
        if (!cancelTarget) return;
        setProcessing(true);
        router.patch(
            route('reservations.cancel', cancelTarget.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setCancelTarget(null);
                },
            }
        );
    };

    const statusTabs = [
        { value: '', label: 'Toutes' },
        { value: 'pending', label: 'En attente' },
        { value: 'approved', label: 'Approuvées' },
        { value: 'rejected', label: 'Refusées' },
        { value: 'canceled', label: 'Annulées' },
    ];

    return (
        <AppLayout
            title="Mes réservations"
            subtitle="Consultez l'historique et le statut de vos demandes de réservation."
            actions={
                <Link
                    href={route('spaces.index')}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
                >
                    <Plus className="h-4 w-4" />
                    Nouvelle réservation
                </Link>
            }
        >
            <Head title="Mes réservations" />

            <div className="mb-5 flex flex-wrap gap-2">
                {statusTabs.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => handleFilterStatus(tab.value)}
                        className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                            filters.status === tab.value
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {reservations.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <CalendarX2 className="mx-auto h-12 w-12 text-slate-300" />
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                        Aucune réservation trouvée
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Vous n&apos;avez pas encore de demande correspondant à ce filtre.
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-5 py-3.5">Espace</th>
                                    <th className="px-5 py-3.5">Date & Créneau</th>
                                    <th className="px-5 py-3.5">Motif</th>
                                    <th className="px-5 py-3.5">Statut</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {reservations.data.map((res) => (
                                    <tr key={res.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-4">
                                            <div className="font-semibold text-slate-900">
                                                {res.room.name}
                                            </div>
                                            <div className="mt-1 flex items-center gap-2">
                                                <span className="text-xs text-slate-500">
                                                    {res.room.code} • {res.room.building}
                                                </span>
                                                <RoomTypeBadge
                                                    type={res.room.type}
                                                    label={res.room.type_label}
                                                />
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                                            <div className="flex items-center gap-1.5 font-medium">
                                                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                                {res.reservation_date}
                                            </div>
                                            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                                                <Clock className="h-3.5 w-3.5 text-slate-400" />
                                                {res.start_time} – {res.end_time}
                                            </div>
                                        </td>
                                        <td className="max-w-xs px-5 py-4 text-slate-600">
                                            <p className="line-clamp-2">{res.reason}</p>
                                            {res.admin_note && (
                                                <p className="mt-1 text-xs text-indigo-700">
                                                    Note admin : {res.admin_note}
                                                </p>
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4">
                                            <ReservationStatusBadge
                                                status={res.status}
                                                label={res.status_label}
                                            />
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Link
                                                    href={route('reservations.show', res.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    Voir
                                                </Link>
                                                {res.can_cancel && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setCancelTarget(res)}
                                                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                                                    >
                                                        Annuler
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <Pagination links={reservations.links} />

            <ConfirmModal
                open={cancelTarget !== null}
                title="Annuler cette réservation ?"
                description={
                    cancelTarget
                        ? `Vous allez annuler votre réservation pour ${cancelTarget.room.name} le ${cancelTarget.reservation_date} (${cancelTarget.start_time} – ${cancelTarget.end_time}). Le créneau sera immédiatement libéré.`
                        : ''
                }
                confirmLabel="Confirmer l'annulation"
                variant="danger"
                processing={processing}
                onConfirm={confirmCancel}
                onClose={() => setCancelTarget(null)}
            />
        </AppLayout>
    );
}
