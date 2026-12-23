import ConfirmModal from '@/Components/ConfirmModal';
import { ReservationStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { ReservationItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Clock, MapPin, MessageSquare, Users } from 'lucide-react';
import { useState } from 'react';

export default function ReservationShow({ reservation }: { reservation: ReservationItem }) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const handleCancel = () => {
        setProcessing(true);
        router.patch(
            route('reservations.cancel', reservation.id),
            {},
            {
                onFinish: () => {
                    setProcessing(false);
                    setConfirmOpen(false);
                },
            }
        );
    };

    return (
        <AppLayout
            title={`Réservation #${reservation.id}`}
            subtitle="Détails de votre demande de réservation."
            actions={
                <Link
                    href={route('reservations.index')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Mes réservations
                </Link>
            }
        >
            <Head title={`Réservation #${reservation.id}`} />

            <div className="mx-auto max-w-3xl space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                    {reservation.room.code}
                                </span>
                                <RoomTypeBadge
                                    type={reservation.room.type}
                                    label={reservation.room.type_label}
                                />
                            </div>
                            <h2 className="mt-1 text-xl font-bold text-slate-900">
                                {reservation.room.name}
                            </h2>
                        </div>
                        <ReservationStatusBadge
                            status={reservation.status}
                            label={reservation.status_label}
                        />
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl bg-slate-50 p-4">
                            <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                <Calendar className="h-4 w-4 text-indigo-500" />
                                Date
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">
                                {reservation.reservation_date}
                            </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4">
                            <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                <Clock className="h-4 w-4 text-indigo-500" />
                                Créneau horaire
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">
                                {reservation.start_time} – {reservation.end_time}
                            </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4">
                            <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                <MapPin className="h-4 w-4 text-indigo-500" />
                                Bâtiment & Localisation
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">
                                {reservation.room.building}
                                {reservation.room.floor ? ` — ${reservation.room.floor}` : ''}
                            </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4">
                            <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                <Users className="h-4 w-4 text-indigo-500" />
                                Capacité
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">
                                {reservation.room.capacity} places
                            </p>
                        </div>
                    </div>

                    <div className="mt-6">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Motif indiqué
                        </h3>
                        <p className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
                            {reservation.reason}
                        </p>
                    </div>

                    {reservation.admin_note && (
                        <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-indigo-800">
                                <MessageSquare className="h-4 w-4" />
                                Note de l&apos;administration
                            </p>
                            <p className="mt-1.5 text-sm text-indigo-950">{reservation.admin_note}</p>
                            {reservation.reviewer_name && (
                                <p className="mt-2 text-xs text-indigo-700">
                                    Traité par {reservation.reviewer_name}
                                    {reservation.reviewed_at ? ` le ${reservation.reviewed_at}` : ''}
                                </p>
                            )}
                        </div>
                    )}

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500">
                        <span>Soumise le {reservation.created_at}</span>
                        {reservation.can_cancel && (
                            <button
                                type="button"
                                onClick={() => setConfirmOpen(true)}
                                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-rose-700"
                            >
                                Annuler cette réservation
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmModal
                open={confirmOpen}
                title="Confirmer l'annulation"
                description="Êtes-vous sûr de vouloir annuler cette réservation ? Le créneau sera immédiatement disponible pour d'autres utilisateurs."
                confirmLabel="Annuler la réservation"
                variant="danger"
                processing={processing}
                onConfirm={handleCancel}
                onClose={() => setConfirmOpen(false)}
            />
        </AppLayout>
    );
}
