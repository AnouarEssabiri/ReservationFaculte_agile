import { ReservationStatus, RoomType } from '@/types';
import { CheckCircle2, Clock, FlaskConical, School, XCircle, Ban } from 'lucide-react';

export function ReservationStatusBadge({
    status,
    label,
}: {
    status: ReservationStatus;
    label?: string;
}) {
    const config: Record<
        ReservationStatus,
        { text: string; className: string; icon: typeof Clock }
    > = {
        pending: {
            text: label ?? 'En attente',
            className: 'bg-amber-50 text-amber-800 ring-amber-200',
            icon: Clock,
        },
        approved: {
            text: label ?? 'Approuvée',
            className: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
            icon: CheckCircle2,
        },
        rejected: {
            text: label ?? 'Refusée',
            className: 'bg-rose-50 text-rose-800 ring-rose-200',
            icon: XCircle,
        },
        canceled: {
            text: label ?? 'Annulée',
            className: 'bg-slate-100 text-slate-700 ring-slate-200',
            icon: Ban,
        },
    };

    const current = config[status];
    const Icon = current.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${current.className}`}
        >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            {current.text}
        </span>
    );
}

export function RoomTypeBadge({ type, label }: { type: RoomType; label?: string }) {
    const isLab = type === 'laboratory';
    const Icon = isLab ? FlaskConical : School;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                isLab
                    ? 'bg-indigo-50 text-indigo-700 ring-indigo-200'
                    : 'bg-sky-50 text-sky-700 ring-sky-200'
            }`}
        >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            {label ?? (isLab ? 'Laboratoire' : 'Salle')}
        </span>
    );
}

export function ActiveStatusBadge({ isActive }: { isActive: boolean }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                isActive
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                    : 'bg-slate-100 text-slate-600 ring-slate-200'
            }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
            />
            {isActive ? 'Actif' : 'Désactivé'}
        </span>
    );
}
