import { ReservationStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { ReservationItem, ReservationStatus } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    Check,
    Clock,
    Loader2,
    MapPin,
    User,
    X,
} from 'lucide-react';
import { useState } from 'react';

interface SameDaySlot {
    id: number;
    start_time: string;
    end_time: string;
    status: ReservationStatus;
    status_label: string;
    user_name: string;
}

export default function AdminReservationShow({
    reservation,
    sameDaySlots,
}: {
    reservation: ReservationItem;
    sameDaySlots: SameDaySlot[];
}) {
    const [adminNote, setAdminNote] = useState(reservation.admin_note ?? '');
    const [processingAction, setProcessingAction] = useState<'approve' | 'reject' | null>(null);

    const submitDecision = (action: 'approve' | 'reject') => {
        setProcessingAction(action);
        const targetRoute =
            action === 'approve'
                ? route('admin.reservations.approve', reservation.id)
                : route('admin.reservations.reject', reservation.id);

        router.patch(
            targetRoute,
            { admin_note: adminNote },
            {
                onFinish: () => setProcessingAction(null),
            }
        );
    };

    const canReview = reservation.status !== 'canceled';

    return (
        <AppLayout
            title={`Demande #${reservation.id}`}
            subtitle="Examen détaillé et décision administrative."
            actions={
                <Link
                    href={route('admin.reservations.index')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Toutes les demandes
                </Link>
            }
        >
            <Head title={`Administration — Demande #${reservation.id}`} />

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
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
                                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                    <User className="h-4 w-4 text-indigo-500" />
                                    Demandeur
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {reservation.user?.name}
                                </p>
                                <p className="text-xs text-slate-500">{reservation.user?.email}</p>
                                {reservation.user?.department && (
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Département : {reservation.user.department}
                                    </p>
                                )}
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4">
                                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                    <Calendar className="h-4 w-4 text-indigo-500" />
                                    Créneau demandé
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {reservation.reservation_date}
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                                    <Clock className="h-3.5 w-3.5" />
                                    {reservation.start_time} – {reservation.end_time}
                                </p>
                                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                    <MapPin className="h-3.5 w-3.5" />
                                    {reservation.room.building}
                                </p>
                            </div>
                        </div>

                        <div className="mt-5">
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Motif de la demande
                            </h3>
                            <p className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
                                {reservation.reason}
                            </p>
                        </div>

                        <div className="mt-4 text-xs text-slate-500">
                            Créée le {reservation.created_at}
                            {reservation.reviewer_name && (
                                <span>
                                    {' '}
                                    • Dernière revue par {reservation.reviewer_name} le{' '}
                                    {reservation.reviewed_at}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <h3 className="text-sm font-semibold text-slate-900">
                            Autres réservations dans cet espace le {reservation.reservation_date}
                        </h3>
                        {sameDaySlots.length === 0 ? (
                            <p className="mt-2 text-sm text-slate-500">
                                Aucune autre réservation ce jour-là pour cet espace.
                            </p>
                        ) : (
                            <div className="mt-3 space-y-2">
                                {sameDaySlots.map((slot) => (
                                    <div
                                        key={slot.id}
                                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
                                    >
                                        <div>
                                            <span className="font-semibold text-slate-900">
                                                {slot.start_time} – {slot.end_time}
                                            </span>
                                            <span className="ml-2 text-xs text-slate-500">
                                                ({slot.user_name})
                                            </span>
                                        </div>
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

                <div>
                    <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h3 className="text-base font-bold text-slate-900">
                            Décision administrative
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            La disponibilité est automatiquement revérifiée en transaction lors de
                            l&apos;approbation.
                        </p>

                        {!canReview ? (
                            <div className="mt-4 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
                                Cette réservation a été annulée par l&apos;utilisateur et ne peut plus
                                être modifiée.
                            </div>
                        ) : (
                            <div className="mt-4 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">
                                        Note administrative
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={adminNote}
                                        onChange={(e) => setAdminNote(e.target.value)}
                                        placeholder="Justification ou consignes d'accès..."
                                        className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    {reservation.status !== 'approved' && (
                                        <button
                                            type="button"
                                            disabled={processingAction !== null}
                                            onClick={() => submitDecision('approve')}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60"
                                        >
                                            {processingAction === 'approve' ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Check className="h-4 w-4" />
                                            )}
                                            Approuver la réservation
                                        </button>
                                    )}
                                    {reservation.status !== 'rejected' && (
                                        <button
                                            type="button"
                                            disabled={processingAction !== null}
                                            onClick={() => submitDecision('reject')}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-rose-700 disabled:opacity-60"
                                        >
                                            {processingAction === 'reject' ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <X className="h-4 w-4" />
                                            )}
                                            Refuser la réservation
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
