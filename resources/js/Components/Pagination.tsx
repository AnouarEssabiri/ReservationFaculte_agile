import { PaginationLink } from '@/types';
import { Link } from '@inertiajs/react';

export default function Pagination({ links }: { links: PaginationLink[] }) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <nav className="mt-6 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
            {links.map((link, index) => {
                const label = link.label
                    .replace('&laquo; Previous', '← Précédent')
                    .replace('Next &raquo;', 'Suivant →')
                    .replace('&laquo;', '←')
                    .replace('&raquo;', '→');

                if (!link.url) {
                    return (
                        <span
                            key={index}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-400"
                        >
                            {label}
                        </span>
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                            link.active
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        {label}
                    </Link>
                );
            })}
        </nav>
    );
}
