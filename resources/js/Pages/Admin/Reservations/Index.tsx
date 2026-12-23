import ConfirmModal from '@/Components/ConfirmModal';
import Pagination from '@/Components/Pagination';
import { ReservationStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { Paginated, ReservationItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Check, ClipboardList, Eye, RotateCcw, Search, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface AdminReservationsIndexProps {
    reservations: Paginated<ReservationItem>;
    filters: {
        search: string;
        status: string;
        type: string;
        date: string;
    };
}

export default function AdminReservationsIndex({
    reservations,
    filters,
}: AdminReservationsIndexProps) {
    const [form, setForm] = useState(filters);
    const [decision, setDecision] = useState<{
        reservation: ReservationItem;
        action: 'approve' | 'reject';
    } | null>(null);
    const [adminNote, setAdminNote] = useState('');
    const [processing, setProcessing] = useState(false);

    const submitFilters = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('admin.reservations.index'), form, {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        const empty = { search: '', status: '', type: '', date: '' };
        setForm(empty);
        router.get(route('admin.reservations.index'));
    };

    const openDecision = (reservation: ReservationItem, action: 'approve' | 'reject') => {
        setAdminNote(reservation.admin_note ?? '');
        setDecision({ reservation, action });
    };

    const confirmDecision = () => {
        if (!decision) return;
        setProcessing(true);
        const targetRoute =
            decision.action === 'approve'
                ? route('admin.reservations.approve', decision.reservation.id)
                : route('admin.reservations.reject', decision.reservation.id);

        router.patch(
            targetRoute,
            { admin_note: adminNote },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setDecision(null);
                    setAdminNote('');
                },
            }
        );
    };

    return (
        <AppLayout
            title="Administration des réservations"
            subtitle="Examinez, approuvez ou refusez les demandes de réservation des utilisateurs."
        >
            <Head title="Administration — Réservations" />

            <form
                onSubmit={submitFilters}
                className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5"
            >
                <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={form.search}
                        onChange={(e) => setForm({ ...form, search: e.target.value })}
                        placeholder="Utilisateur, salle, motif..."
                        className="block w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                </div>
                <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                    <option value="">Tous les statuts</option>
                    <option value="pending">En attente</option>
                    <option value="approved">Approuvée</option>
                    <option value="rejected">Refusée</option>
                    <option value="canceled">Annulée</option>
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
                <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <div className="flex items-center gap-2">
                    <button
                        type="submit"
                        className="flex-1 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        Filtrer
                    </button>
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="rounded-xl border border-slate-300 p-2 text-slate-600 hover:bg-slate-50"
                        title="Réinitialiser"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </button>
                </div>
            </form>

            {reservations.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <ClipboardList className="mx-auto h-12 w-12 text-slate-300" />
                    <p className="mt-4 text-base font-semibold text-slate-900">
                        Aucune demande de réservation trouvée
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-5 py-3.5">Demandeur</th>
                                    <th className="px-5 py-3.5">Espace</th>
                                    <th className="px-5 py-3.5">Date & Créneau</th>
                                    <th className="px-5 py-3.5">Statut</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {reservations.data.map((res) => (
                                    <tr key={res.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-slate-900">
                                                {res.user?.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {res.user?.email}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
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
                                        <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                                            <p className="font-medium">{res.reservation_date}</p>
                                            <p className="text-xs text-slate-500">
                                                {res.start_time} – {res.end_time}
                                            </p>
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4">
                                            <ReservationStatusBadge
                                                status={res.status}
                                                label={res.status_label}
                                            />
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <Link
                                                    href={route('admin.reservations.show', res.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    Détails
                                                </Link>
                                                {res.status === 'pending' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => openDecision(res, 'approve')}
                                                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                                                        >
                                                            <Check className="h-3.5 w-3.5" />
                                                            Approuver
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => openDecision(res, 'reject')}
                                                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100"
                                                        >
                                                            <X className="h-3.5 w-3.5" />
                                                            Refuser
                                                        </button>
                                                    </>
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
                open={decision !== null}
                title={
                    decision?.action === 'approve'
                        ? 'Approuver cette demande ?'
                        : 'Refuser cette demande ?'
                }
                description={
                    decision
                        ? `${decision.reservation.room.name} — ${decision.reservation.reservation_date} (${decision.reservation.start_time} – ${decision.reservation.end_time}) par ${decision.reservation.user?.name}.`
                        : ''
                }
                confirmLabel={
                    decision?.action === 'approve' ? 'Approuver' : 'Refuser la demande'
                }
                variant={decision?.action === 'approve' ? 'success' : 'danger'}
                processing={processing}
                onConfirm={confirmDecision}
                onClose={() => setDecision(null)}
            >
                <div>
                    <label className="block text-xs font-medium text-slate-700">
                        Note administrative (optionnelle)
                    </label>
                    <textarea
                        rows={3}
                        value={adminNote}
                        onChange={(e) => setAdminNote(e.target.value)}
                        placeholder="Ajoutez un commentaire visible par l'utilisateur..."
                        className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                </div>
            </ConfirmModal>
        </AppLayout>
    );
}
