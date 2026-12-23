import { Head, Link } from '@inertiajs/react';
import {
    Building2,
    CalendarCheck2,
    CheckCircle2,
    Clock,
    FlaskConical,
    GraduationCap,
    ShieldCheck,
} from 'lucide-react';

interface WelcomeProps {
    stats: {
        rooms_count: number;
        labs_count: number;
        buildings_count: number;
    };
}

export default function Welcome({ stats }: WelcomeProps) {
    return (
        <>
            <Head title="Accueil" />
            <div className="min-h-screen bg-slate-50">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                                <GraduationCap className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-base font-bold text-slate-900">ReservationFaculte</p>
                                <p className="text-xs text-slate-500">Gestion des réservations universitaires</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link
                                href={route('login')}
                                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                            >
                                Connexion
                            </Link>
                            <Link
                                href={route('register')}
                                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
                            >
                                Créer un compte
                            </Link>
                        </div>
                    </div>
                </header>

                <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 py-20 text-white">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-3xl">
                            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/30">
                                Portail académique de réservation
                            </span>
                            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
                                Réservez une salle ou un laboratoire libre en toute simplicité
                            </h1>
                            <p className="mt-5 text-lg leading-relaxed text-slate-300">
                                Consultez les disponibilités réelles des espaces universitaires, soumettez vos
                                demandes de réservation et suivez leur validation administrative sans risque de
                                double réservation.
                            </p>
                            <div className="mt-8 flex flex-wrap items-center gap-4">
                                <Link
                                    href={route('register')}
                                    className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-400"
                                >
                                    Commencer maintenant
                                </Link>
                                <Link
                                    href={route('login')}
                                    className="rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
                                >
                                    Se connecter à mon espace
                                </Link>
                            </div>
                        </div>

                        <div className="mt-14 grid gap-4 sm:grid-cols-3">
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xs">
                                <Building2 className="h-6 w-6 text-indigo-300" />
                                <p className="mt-3 text-3xl font-bold">{stats.rooms_count}</p>
                                <p className="mt-1 text-sm text-slate-300">Salles de cours & amphithéâtres actifs</p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xs">
                                <FlaskConical className="h-6 w-6 text-sky-300" />
                                <p className="mt-3 text-3xl font-bold">{stats.labs_count}</p>
                                <p className="mt-1 text-sm text-slate-300">Laboratoires équipés disponibles</p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xs">
                                <CalendarCheck2 className="h-6 w-6 text-emerald-300" />
                                <p className="mt-3 text-3xl font-bold">{stats.buildings_count}</p>
                                <p className="mt-1 text-sm text-slate-300">Pavillons & bâtiments couverts</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                    <div className="grid gap-6 md:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <Clock className="h-6 w-6 text-indigo-600" />
                            <h2 className="mt-4 text-base font-semibold text-slate-900">
                                Disponibilité temps réel
                            </h2>
                            <p className="mt-2 text-sm text-slate-600">
                                Filtrez par type, bâtiment, capacité et créneau horaire. Les créneaux en attente ou
                                approuvés sont protégés contre tout chevauchement.
                            </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                            <h2 className="mt-4 text-base font-semibold text-slate-900">
                                Suivi transparent des demandes
                            </h2>
                            <p className="mt-2 text-sm text-slate-600">
                                Suivez l&apos;avancement de chaque réservation (en attente, approuvée, refusée ou
                                annulée) avec les remarques de l&apos;administration.
                            </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <ShieldCheck className="h-6 w-6 text-sky-600" />
                            <h2 className="mt-4 text-base font-semibold text-slate-900">
                                Gouvernance administrative
                            </h2>
                            <p className="mt-2 text-sm text-slate-600">
                                Tableau de bord dédié aux administrateurs pour gérer les salles, les laboratoires et
                                valider les demandes en toute sécurité.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
