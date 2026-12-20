import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Room } from '@/types/domain';
import { Head, Link, router } from '@inertiajs/react';

export default function Rooms({ rooms }: { rooms: Room[] }) {
    const deactivate = (room: Room) => { if (window.confirm(`Désactiver ${room.name} ? Son historique sera conservé.`)) router.patch(route('admin.rooms.deactivate', room.id)); };
    return <AuthenticatedLayout header="Administration des espaces"><Head title="Administration des espaces" />
        <Link href={route('admin.rooms.create')} className="mb-5 inline-block rounded bg-indigo-700 px-4 py-2 text-white">Créer un espace</Link>
        {rooms.length ? <div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">Espace</th><th className="p-3">Type</th><th className="p-3">Bâtiment</th><th className="p-3">Capacité</th><th className="p-3">État</th><th className="p-3">Actions</th></tr></thead><tbody>{rooms.map(room => <tr key={room.id} className="border-t"><td className="p-3 font-medium">{room.name}<div className="text-slate-500">{room.code}</div></td><td className="p-3">{room.type}</td><td className="p-3">{room.building}</td><td className="p-3">{room.capacity}</td><td className="p-3">{room.is_active ? 'Actif' : 'Désactivé'}</td><td className="p-3"><Link href={route('admin.rooms.edit', room.id)} className="text-indigo-700">Voir / modifier</Link>{room.is_active && <button onClick={() => deactivate(room)} className="ml-3 text-rose-700">Désactiver</button>}</td></tr>)}</tbody></table></div> : <p>Aucun espace créé.</p>}
    </AuthenticatedLayout>;
}
