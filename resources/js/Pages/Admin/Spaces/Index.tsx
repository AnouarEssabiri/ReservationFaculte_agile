import ConfirmModal from '@/Components/ConfirmModal';
import Pagination from '@/Components/Pagination';
import { ActiveStatusBadge, RoomTypeBadge } from '@/Components/StatusBadge';
import AppLayout from '@/Layouts/AppLayout';
import { Paginated, RoomItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Building2, Edit3, Eye, Plus, Power, RotateCcw, Search, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface AdminSpacesIndexProps {
    rooms: Paginated<RoomItem>;
    buildings: string[];
    filters: {
        search: string;
        type: string;
        status: string;
        building: string;
    };
}

export default function AdminSpacesIndex({ rooms, buildings, filters }: AdminSpacesIndexProps) {
    const [form, setForm] = useState(filters);
    const [toggleTarget, setToggleTarget] = useState<RoomItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<RoomItem | null>(null);
    const [processing, setProcessing] = useState(false);

    const submitFilters = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('admin.spaces.index'), form, { preserveState: true, replace: true });
    };

    const resetFilters = () => {
        const empty = { search: '', type: '', status: '', building: '' };
        setForm(empty);
        router.get(route('admin.spaces.index'));
    };

    const confirmToggle = () => {
        if (!toggleTarget) return;
        setProcessing(true);
        router.patch(
            route('admin.spaces.toggle-status', toggleTarget.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setToggleTarget(null);
                },
            }
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setProcessing(true);
        router.delete(route('admin.spaces.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AppLayout
            title="Gestion des salles et laboratoires"
            subtitle="Créez, modifiez, activez ou désactivez les espaces universitaires."
            actions={
                <Link
                    href={route('admin.spaces.create')}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
                >
                    <Plus className="h-4 w-4" />
                    Ajouter un espace
                </Link>
            }
        >
            <Head title="Administration — Salles & Laboratoires" />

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
                        placeholder="Nom, code, bâtiment..."
                        className="block w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                </div>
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
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                    <option value="">Tous les états</option>
                    <option value="active">Actifs</option>
                    <option value="inactive">Désactivés</option>
                </select>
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

            {rooms.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <Building2 className="mx-auto h-12 w-12 text-slate-300" />
                    <p className="mt-4 text-base font-semibold text-slate-900">Aucun espace trouvé</p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-5 py-3.5">Espace</th>
                                    <th className="px-5 py-3.5">Localisation</th>
                                    <th className="px-5 py-3.5">Capacité</th>
                                    <th className="px-5 py-3.5">État</th>
                                    <th className="px-5 py-3.5">Réservations</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {rooms.data.map((room) => (
                                    <tr key={room.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-slate-900">
                                                    {room.name}
                                                </span>
                                                <RoomTypeBadge
                                                    type={room.type}
                                                    label={room.type_label}
                                                />
                                            </div>
                                            <p className="mt-0.5 text-xs text-slate-500">{room.code}</p>
                                        </td>
                                        <td className="px-5 py-4 text-slate-700">
                                            <p className="font-medium">{room.building}</p>
                                            <p className="text-xs text-slate-500">
                                                {[room.floor, room.location].filter(Boolean).join(' • ') || '—'}
                                            </p>
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                                            {room.capacity} places
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4">
                                            <ActiveStatusBadge isActive={room.is_active} />
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                                            {room.reservations_count ?? 0}
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <Link
                                                    href={route('admin.spaces.show', room.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    Historique
                                                </Link>
                                                <Link
                                                    href={route('admin.spaces.edit', room.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                                >
                                                    <Edit3 className="h-3.5 w-3.5" />
                                                    Modifier
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setToggleTarget(room)}
                                                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                                                        room.is_active
                                                            ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                                            : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                                    }`}
                                                >
                                                    <Power className="h-3.5 w-3.5" />
                                                    {room.is_active ? 'Désactiver' : 'Activer'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(room)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                    Supprimer
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <Pagination links={rooms.links} />

            <ConfirmModal
                open={toggleTarget !== null}
                title={
                    toggleTarget?.is_active ? 'Désactiver cet espace ?' : 'Activer cet espace ?'
                }
                description={
                    toggleTarget?.is_active
                        ? `L'espace « ${toggleTarget.name} » ne sera plus visible ni réservable par les utilisateurs tant qu'il reste désactivé.`
                        : `L'espace « ${toggleTarget?.name} » redeviendra immédiatement disponible dans la recherche.`
                }
                confirmLabel={toggleTarget?.is_active ? 'Désactiver' : 'Activer'}
                variant={toggleTarget?.is_active ? 'danger' : 'success'}
                processing={processing}
                onConfirm={confirmToggle}
                onClose={() => setToggleTarget(null)}
            />
            <ConfirmModal
                open={deleteTarget !== null}
                title="Supprimer cet espace ?"
                description={`L'espace « ${deleteTarget?.name} » sera définitivement supprimé s'il n'a aucune réservation active ou en attente.`}
                confirmLabel="Supprimer"
                variant="danger"
                processing={processing}
                onConfirm={confirmDelete}
                onClose={() => setDeleteTarget(null)}
            />
        </AppLayout>
    );
}
