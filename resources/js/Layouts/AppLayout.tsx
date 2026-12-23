import FlashBanner from '@/Components/FlashBanner';
import { PageProps } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Building2,
    CalendarCheck2,
    CalendarDays,
    ClipboardList,
    GraduationCap,
    LayoutDashboard,
    LogOut,
    Menu,
    Search,
    ShieldCheck,
    UserCircle2,
    X,
} from 'lucide-react';
import { ReactNode, useState } from 'react';

interface AppLayoutProps {
    title?: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
}

export default function AppLayout({ title, subtitle, actions, children }: AppLayoutProps) {
    const { auth, flash } = usePage<PageProps>().props;
    const user = auth.user;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const currentUrl = typeof window !== 'undefined' ? window.location.pathname : '';

    const userNav = [
        { name: 'Tableau de bord', href: route('dashboard'), match: '/dashboard', icon: LayoutDashboard },
        { name: 'Rechercher un espace', href: route('spaces.index'), match: '/spaces', icon: Search },
        { name: 'Planning & Export PDF', href: route('planning.index'), match: '/planning', icon: CalendarDays },
        { name: 'Mes réservations', href: route('reservations.index'), match: '/reservations', icon: CalendarCheck2 },
        { name: 'Mon profil', href: route('profile.edit'), match: '/profile', icon: UserCircle2 },
    ];

    const adminNav = [
        { name: 'Tableau de bord admin', href: route('admin.dashboard'), match: '/admin/dashboard', icon: ShieldCheck },
        { name: 'Salles & Laboratoires', href: route('admin.spaces.index'), match: '/admin/spaces', icon: Building2 },
        { name: 'Demandes de réservation', href: route('admin.reservations.index'), match: '/admin/reservations', icon: ClipboardList },
    ];

    const isActive = (match: string) => {
        if (match === '/dashboard' || match === '/admin/dashboard') {
            return currentUrl === match;
        }
        return currentUrl.startsWith(match);
    };

    const handleLogout = () => {
        router.post(route('logout'));
    };

    const renderNavContent = () => (
        <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-sm">
                    <GraduationCap className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                    <p className="truncate text-sm font-bold tracking-tight text-white">
                        ReservationFaculte
                    </p>
                    <p className="truncate text-xs text-slate-400">
                        Réservations universitaires
                    </p>
                </div>
            </div>

            <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
                {user?.is_admin && (
                    <div>
                        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Administration
                        </p>
                        <div className="space-y-1">
                            {adminNav.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.match);
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                            active
                                                ? 'bg-indigo-600 text-white shadow-xs'
                                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        <span>{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div>
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Espace utilisateur
                    </p>
                    <div className="space-y-1">
                        {userNav.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.match);
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                        active
                                            ? 'bg-indigo-600 text-white shadow-xs'
                                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                    }`}
                                >
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span>{item.name}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </nav>

            {user && (
                <div className="border-t border-slate-800 p-4">
                    <div className="mb-3 rounded-xl bg-slate-800/70 p-3">
                        <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                        <p className="truncate text-xs text-slate-400">{user.email}</p>
                        <span className="mt-2 inline-flex items-center rounded-md bg-indigo-500/20 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                            {user.role_label}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-rose-600 hover:border-rose-600 hover:text-white"
                    >
                        <LogOut className="h-4 w-4" />
                        Déconnexion
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 lg:flex">
            {/* Desktop sidebar */}
            <aside className="hidden w-68 shrink-0 bg-slate-900 lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
                {renderNavContent()}
            </aside>

            {/* Mobile drawer */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-40 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <aside className="relative z-50 flex w-72 max-w-[85vw] flex-col bg-slate-900 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(false)}
                            className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                            aria-label="Fermer le menu"
                        >
                            <X className="h-5 w-5" />
                        </button>
                        {renderNavContent()}
                    </aside>
                </div>
            )}

            {/* Main column */}
            <div className="flex min-h-screen flex-1 flex-col lg:pl-68">
                <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-sm">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(true)}
                                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                                aria-label="Ouvrir le menu"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                            <div>
                                {title && (
                                    <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                        {title}
                                    </h1>
                                )}
                                {subtitle && (
                                    <p className="text-xs text-slate-500 sm:text-sm">{subtitle}</p>
                                )}
                            </div>
                        </div>
                        {actions && <div className="flex items-center gap-2">{actions}</div>}
                    </div>
                </header>

                <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    <FlashBanner flash={flash} />
                    {children}
                </main>
            </div>
        </div>
    );
}
