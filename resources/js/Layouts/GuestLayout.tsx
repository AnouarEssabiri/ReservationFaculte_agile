import { Link } from '@inertiajs/react';
import { GraduationCap } from 'lucide-react';
import { ReactNode } from 'react';

export default function GuestLayout({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle?: string;
    children: ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-md">
                <Link href={route('home')} className="mb-8 flex items-center justify-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
                        <GraduationCap className="h-7 w-7" />
                    </div>
                    <div className="text-left">
                        <p className="text-xl font-bold tracking-tight text-white">ReservationFaculte</p>
                        <p className="text-xs text-indigo-200">Gestion des réservations universitaires</p>
                    </div>
                </Link>

                <div className="rounded-2xl bg-white p-8 shadow-2xl ring-1 ring-white/10">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
                        {subtitle && <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>}
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
