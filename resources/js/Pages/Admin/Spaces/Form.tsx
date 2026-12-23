import AppLayout from '@/Layouts/AppLayout';
import { RoomType } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2, Plus, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface EditableRoom {
    id: number;
    name: string;
    code: string;
    type: RoomType;
    building: string;
    floor: string;
    location: string;
    capacity: number;
    description: string;
    equipment: string[];
    is_active: boolean;
}

export default function AdminSpaceForm({ room }: { room: EditableRoom | null }) {
    const isEditing = room !== null;

    const { data, setData, post, put, processing, errors } = useForm({
        name: room?.name ?? '',
        code: room?.code ?? '',
        type: room?.type ?? ('room' as RoomType),
        building: room?.building ?? '',
        floor: room?.floor ?? '',
        location: room?.location ?? '',
        capacity: room?.capacity ?? 30,
        description: room?.description ?? '',
        equipment: room?.equipment ?? ([] as string[]),
        is_active: room?.is_active ?? true,
    });

    const [newEquipment, setNewEquipment] = useState('');

    const addEquipment = () => {
        const cleaned = newEquipment.trim();
        if (!cleaned || data.equipment.includes(cleaned)) return;
        setData('equipment', [...data.equipment, cleaned]);
        setNewEquipment('');
    };

    const removeEquipment = (item: string) => {
        setData(
            'equipment',
            data.equipment.filter((eq) => eq !== item)
        );
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (isEditing && room) {
            put(route('admin.spaces.update', room.id));
        } else {
            post(route('admin.spaces.store'));
        }
    };

    return (
        <AppLayout
            title={isEditing ? `Modifier « ${room?.name} »` : 'Créer une salle ou un laboratoire'}
            subtitle="Renseignez les caractéristiques, la localisation et les équipements de l'espace."
            actions={
                <Link
                    href={route('admin.spaces.index')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Retour à la liste
                </Link>
            }
        >
            <Head title={isEditing ? 'Modifier un espace' : 'Nouvel espace'} />

            <form
                onSubmit={submit}
                className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-slate-700">
                            Nom de l&apos;espace *
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                            placeholder="Ex. Laboratoire Informatique L3"
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                        {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Code identifiant *
                        </label>
                        <input
                            type="text"
                            value={data.code}
                            onChange={(e) => setData('code', e.target.value.toUpperCase())}
                            required
                            placeholder="Ex. LAB-INF-03"
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm uppercase focus:border-indigo-500 focus:outline-none"
                        />
                        {errors.code && <p className="mt-1 text-xs text-rose-600">{errors.code}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Type d&apos;espace *
                        </label>
                        <select
                            value={data.type}
                            onChange={(e) => setData('type', e.target.value as RoomType)}
                            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        >
                            <option value="room">Salle</option>
                            <option value="laboratory">Laboratoire</option>
                        </select>
                        {errors.type && <p className="mt-1 text-xs text-rose-600">{errors.type}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">Bâtiment *</label>
                        <input
                            type="text"
                            value={data.building}
                            onChange={(e) => setData('building', e.target.value)}
                            required
                            placeholder="Ex. Bâtiment Informatique"
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                        {errors.building && (
                            <p className="mt-1 text-xs text-rose-600">{errors.building}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Capacité (places) *
                        </label>
                        <input
                            type="number"
                            min={1}
                            max={2000}
                            value={data.capacity}
                            onChange={(e) => setData('capacity', Number(e.target.value))}
                            required
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                        {errors.capacity && (
                            <p className="mt-1 text-xs text-rose-600">{errors.capacity}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">Étage</label>
                        <input
                            type="text"
                            value={data.floor}
                            onChange={(e) => setData('floor', e.target.value)}
                            placeholder="Ex. 2e étage"
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Emplacement précis
                        </label>
                        <input
                            type="text"
                            value={data.location}
                            onChange={(e) => setData('location', e.target.value)}
                            placeholder="Ex. Aile Nord, porte 204"
                            className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700">Description</label>
                    <textarea
                        rows={3}
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder="Usage recommandé, équipements particuliers, accès..."
                        className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Équipements & installations
                    </label>
                    <div className="mt-1 flex gap-2">
                        <input
                            type="text"
                            value={newEquipment}
                            onChange={(e) => setNewEquipment(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    addEquipment();
                                }
                            }}
                            placeholder="Ex. Vidéoprojecteur, Tableau blanc, Climatisation..."
                            className="block flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                            type="button"
                            onClick={addEquipment}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                            <Plus className="h-4 w-4" />
                            Ajouter
                        </button>
                    </div>
                    {data.equipment.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {data.equipment.map((eq) => (
                                <span
                                    key={eq}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800 ring-1 ring-indigo-200"
                                >
                                    {eq}
                                    <button
                                        type="button"
                                        onClick={() => removeEquipment(eq)}
                                        className="rounded-full p-0.5 hover:bg-indigo-200/60"
                                        aria-label={`Retirer ${eq}`}
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                <label className="flex items-center gap-2.5 text-sm text-slate-700">
                    <input
                        type="checkbox"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    Espace actif (visible et réservable par les utilisateurs)
                </label>

                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                    <Link
                        href={route('admin.spaces.index')}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Annuler
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                        {isEditing ? 'Enregistrer les modifications' : 'Créer l\'espace'}
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
