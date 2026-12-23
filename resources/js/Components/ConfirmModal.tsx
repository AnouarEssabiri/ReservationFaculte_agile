import { Loader2, X } from 'lucide-react';
import { ReactNode } from 'react';

interface ConfirmModalProps {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel?: string;
    variant?: 'primary' | 'danger' | 'success';
    processing?: boolean;
    onConfirm: () => void;
    onClose: () => void;
    children?: ReactNode;
}

export default function ConfirmModal({
    open,
    title,
    description,
    confirmLabel,
    cancelLabel = 'Annuler',
    variant = 'primary',
    processing = false,
    onConfirm,
    onClose,
    children,
}: ConfirmModalProps) {
    if (!open) {
        return null;
    }

    const buttonClasses = {
        primary: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500 text-white',
        danger: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 text-white',
        success: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 text-white',
    }[variant];

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h3 id="modal-title" className="text-lg font-semibold text-slate-900">
                            {title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-600">{description}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Fermer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {children && <div className="mt-4">{children}</div>}

                <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 ${buttonClasses}`}
                    >
                        {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
