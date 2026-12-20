import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FormField from '@/Components/FormField';
import { Room } from '@/types/domain';
import { Head, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

export default function RoomForm({ room }: { room: Room | null }) {
    const { data, setData, post, put, errors, processing } = useForm({ code: room?.code || '', name: room?.name || '', type: room?.type || 'salle', building: room?.building || '', capacity: room?.capacity || 1, equipment: room?.equipment || '', description: room?.description || '' });
    const submit = (e: FormEvent) => { e.preventDefault(); room ? put(route('admin.rooms.update', room.id)) : post(route('admin.rooms.store')); };
    const input = 'w-full rounded border-slate-300';
    return <AuthenticatedLayout header={room ? `Modifier ${room.name}` : 'Créer un espace'}><Head title={room ? 'Modifier un espace' : 'Créer un espace'} />
        <form onSubmit={submit} className="max-w-2xl space-y-4 rounded-xl border bg-white p-6">
            {room && <p className="text-sm text-slate-600">État : {room.is_active ? 'Actif' : 'Désactivé'}</p>}
            <div className="grid gap-4 sm:grid-cols-2"><FormField label="Code" name="code" error={errors.code}><input required id="code" className={input} value={data.code} onChange={e => setData('code', e.target.value)} /></FormField><FormField label="Nom" name="name" error={errors.name}><input required id="name" className={input} value={data.name} onChange={e => setData('name', e.target.value)} /></FormField></div>
            <div className="grid gap-4 sm:grid-cols-2"><FormField label="Type" name="type" error={errors.type}><select id="type" className={input} value={data.type} onChange={e => setData('type', e.target.value as Room['type'])}><option value="salle">Salle</option><option value="laboratoire">Laboratoire</option></select></FormField><FormField label="Bâtiment" name="building" error={errors.building}><input required id="building" className={input} value={data.building} onChange={e => setData('building', e.target.value)} /></FormField></div>
            <FormField label="Capacité" name="capacity" error={errors.capacity}><input required id="capacity" type="number" min="1" className={input} value={data.capacity} onChange={e => setData('capacity', Number(e.target.value))} /></FormField>
            <FormField label="Équipement" name="equipment" error={errors.equipment}><textarea id="equipment" className={input} value={data.equipment} onChange={e => setData('equipment', e.target.value)} /></FormField>
            <FormField label="Description" name="description" error={errors.description}><textarea id="description" className={input} value={data.description} onChange={e => setData('description', e.target.value)} /></FormField>
            <button disabled={processing} className="rounded bg-indigo-700 px-4 py-2 text-white disabled:opacity-50">Enregistrer</button>
        </form>
    </AuthenticatedLayout>;
}
