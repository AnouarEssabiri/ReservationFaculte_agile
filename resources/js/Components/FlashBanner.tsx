import { FlashMessages } from '@/types';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function FlashBanner({ flash }: { flash: FlashMessages }) {
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        setDismissed(false);
    }, [flash.success, flash.error, flash.status]);

    if (dismissed) {
        return null;
    }

    if (flash.error) {
        return (
            <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 shadow-xs">
                <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{flash.error}</span>
                </div>
                <button
                    type="button"
                    onClick={() => setDismissed(true)}
                    className="rounded-md p-0.5 text-rose-500 hover:bg-rose-100"
                    aria-label="Fermer la notification"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        );
    }

    if (flash.success) {
        return (
            <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 shadow-xs">
                <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{flash.success}</span>
                </div>
                <button
                    type="button"
                    onClick={() => setDismissed(true)}
                    className="rounded-md p-0.5 text-emerald-500 hover:bg-emerald-100"
                    aria-label="Fermer la notification"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        );
    }

    if (flash.status) {
        return (
            <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800 shadow-xs">
                <div className="flex items-start gap-2.5">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>{flash.status}</span>
                </div>
                <button
                    type="button"
                    onClick={() => setDismissed(true)}
                    className="rounded-md p-0.5 text-indigo-500 hover:bg-indigo-100"
                    aria-label="Fermer la notification"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        );
    }

    return null;
}
