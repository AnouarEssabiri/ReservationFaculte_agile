import Pagination from '@/Components/Pagination';
import { ActiveStatusBadge, ReservationStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { Paginated, ReservationStatus, RoomItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Edit3, MapPin, Users, Wrench } from 'lucide-react';

interface RoomReservationHistoryItem {
    id: number;
    reservation_date: string;
    start_time: string;
    end_time: string;
    reason: string;
    status: ReservationStatus;
    status_label: string;
    admin_note: string | null;
    user: {
        id: number;
        name: string;
        email: string;
    };
}

export default function AdminSpaceShow({
    room,
    reservations,
}: {
    room: RoomItem;
    reservations: Paginated<RoomReservationHistoryItem>;
}) {
    return (
        <AppLayout
            title={room.name}
            subtitle={`Historique et fiche détaillée (${room.code})`}
            actions={
                <div className="flex items-center gap-2">
                    <Link
                        href={route('admin.spaces.index')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Retour
                    </Link>
                    <Link
                        href={route('admin.spaces.edit', room.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        <Edit3 className="h-4 w-4" />
                        Modifier
                    </Link>
                </div>
            }
        >
            <Head title={`Administration — ${room.name}`} />

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center gap-2">
                    <RoomTypeBadge type={room.type} label={room.type_label} />
                    <ActiveStatusBadge isActive={room.is_active} />
                    <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {room.code}
                    </span>
                </div>

                {room.description && (
                    <p className="mt-4 text-sm text-slate-700">{room.description}</p>
                )}

                <div className="mt-4 flex flex-wrap gap-6 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-indigo-500" />
                        {room.building}
                        {room.floor ? `, ${room.floor}` : ''}
                        {room.location ? ` (${room.location})` : ''}
                    </span>
                    <span className="inline-flex items-center gap-2">
                        <Users className="h-4 w-4 text-indigo-500" />
                        {room.capacity} places
                    </span>
                </div>

                {room.equipment.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                        <Wrench className="h-4 w-4 text-slate-400" />
                        {room.equipment.map((eq) => (
                            <span
                                key={eq}
                                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                            >
                                {eq}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="border-b border-slate-100 px-6 py-4">
                    <h2 className="text-base font-semibold text-slate-900">
                        Historique des réservations ({reservations.total})
                    </h2>
                </div>

                {reservations.data.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                        Aucune réservation enregistrée pour cet espace.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3">Demandeur</th>
                                    <th className="px-6 py-3">Date & Créneau</th>
                                    <th className="px-6 py-3">Motif</th>
                                    <th className="px-6 py-3">Statut</th>
                                    <th className="px-6 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {reservations.data.map((res) => (
                                    <tr key={res.id} className="hover:bg-slate-50/70">
                                        <td className="px-6 py-3.5">
                                            <p className="font-semibold text-slate-900">{res.user.name}</p>
                                            <p className="text-xs text-slate-500">{res.user.email}</p>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-3.5 text-slate-700">
                                            <p className="font-medium">{res.reservation_date}</p>
                                            <p className="text-xs text-slate-500">
                                                {res.start_time} – {res.end_time}
                                            </p>
                                        </td>
                                        <td className="max-w-xs px-6 py-3.5 text-slate-600">
                                            <p className="line-clamp-2">{res.reason}</p>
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
                                                Détails
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <Pagination links={reservations.links} />
        </AppLayout>
    );
}
