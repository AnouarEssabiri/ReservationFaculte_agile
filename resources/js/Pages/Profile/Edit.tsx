import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { FormEvent } from 'react';

interface ProfileProps {
    user: {
        id: number;
        name: string;
        email: string;
        department: string | null;
        role_label: string;
    };
}

export default function ProfileEdit({ user }: ProfileProps) {
    const profileForm = useForm({
        name: user.name,
        email: user.email,
        department: user.department ?? '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (e: FormEvent) => {
        e.preventDefault();
        profileForm.patch(route('profile.update'));
    };

    const submitPassword = (e: FormEvent) => {
        e.preventDefault();
        passwordForm.put(route('profile.password.update'), {
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <AppLayout title="Mon profil" subtitle="Gérez vos informations personnelles et votre mot de passe.">
            <Head title="Mon profil" />

            <div className="mx-auto max-w-3xl space-y-6">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                Informations du compte
                            </h2>
                            <p className="text-xs text-slate-500">Rôle actuel : {user.role_label}</p>
                        </div>
                    </div>

                    <form onSubmit={submitProfile} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Nom complet
                            </label>
                            <input
                                type="text"
                                value={profileForm.data.name}
                                onChange={(e) => profileForm.setData('name', e.target.value)}
                                required
                                className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                            />
                            {profileForm.errors.name && (
                                <p className="mt-1 text-xs text-rose-600">{profileForm.errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Adresse e-mail
                            </label>
                            <input
                                type="email"
                                value={profileForm.data.email}
                                onChange={(e) => profileForm.setData('email', e.target.value)}
                                required
                                className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                            />
                            {profileForm.errors.email && (
                                <p className="mt-1 text-xs text-rose-600">{profileForm.errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Département / Filière
                            </label>
                            <input
                                type="text"
                                value={profileForm.data.department}
                                onChange={(e) => profileForm.setData('department', e.target.value)}
                                className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={profileForm.processing}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {profileForm.processing && <Loader2 className="h-4 w-4 animate-spin" />}
                            Enregistrer les modifications
                        </button>
                    </form>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="mb-4 text-base font-semibold text-slate-900">
                        Modifier le mot de passe
                    </h2>

                    <form onSubmit={submitPassword} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Mot de passe actuel
                            </label>
                            <input
                                type="password"
                                value={passwordForm.data.current_password}
                                onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                required
                                className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                            />
                            {passwordForm.errors.current_password && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {passwordForm.errors.current_password}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">
                                    Nouveau mot de passe
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                    required
                                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                                />
                                {passwordForm.errors.password && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {passwordForm.errors.password}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">
                                    Confirmer le nouveau mot de passe
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) =>
                                        passwordForm.setData('password_confirmation', e.target.value)
                                    }
                                    required
                                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={passwordForm.processing}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                        >
                            {passwordForm.processing && <Loader2 className="h-4 w-4 animate-spin" />}
                            Mettre à jour le mot de passe
                        </button>
                    </form>
                </section>
            </div>
        </AppLayout>
    );
}
