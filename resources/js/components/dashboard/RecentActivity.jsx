import React from 'react';
import {
    ArrowDownCircle,
    ArrowUpCircle,
    RefreshCw,
    ShoppingCart,
    Activity,
} from 'lucide-react';

const MOVEMENT_CONFIG = {
    Entrada: {
        Icon: ArrowDownCircle,
        color: '#22c55e',
        bg: '#f0fdf4',
        label: 'Entrada',
    },
    Ajuste: {
        Icon: RefreshCw,
        color: '#24B1B1',
        bg: '#e0f7f7',
        label: 'Ajuste',
    },
    'Salida manual': {
        Icon: ArrowUpCircle,
        color: '#f59e0b',
        bg: '#fffbeb',
        label: 'Salida',
    },
    'Salida por venta': {
        Icon: ShoppingCart,
        color: '#24B1B1',
        bg: '#f0fdfa',
        label: 'Venta',
    },
};

function getConfig(type) {
    return (
        MOVEMENT_CONFIG[type] ?? {
            Icon: Activity,
            color: '#6b7280',
            bg: '#f9fafb',
            label: type ?? 'Movimiento',
        }
    );
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    try {
        const [y, m, d] = dateStr.split('-').map(Number);
        const date = new Date(y, m - 1, d);
        return date.toLocaleDateString('es-PE', {
            day: '2-digit',
            month: 'short',
        });
    } catch {
        return dateStr;
    }
}

function SkeletonRow() {
    return (
        <div className="flex items-start gap-3 py-3.5">
            <div className="skeleton-shimmer mt-0.5 h-9 w-9 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2 pt-0.5">
                <div className="flex items-start justify-between gap-2">
                    <div className="skeleton-shimmer h-3.5 w-3/5 rounded" />
                    <div className="skeleton-shimmer h-3 w-10 rounded" />
                </div>
                <div className="flex gap-2">
                    <div className="skeleton-shimmer h-5 w-14 rounded" />
                    <div className="skeleton-shimmer h-5 w-10 rounded" />
                </div>
            </div>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="empty-state-enter flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-bg-softer ring-1 ring-[#E8EDF3]">
                <Activity size={24} strokeWidth={1.7} className="text-[#C8D4E0]" />
            </div>
            <p className="mt-5 text-sm font-bold text-[#112D4E]/45">
                Sin actividad registrada
            </p>
            <p className="mt-1.5 max-w-[180px] text-xs leading-relaxed text-[#112D4E]/28">
                Los movimientos del inventario aparecerán aquí.
            </p>
        </div>
    );
}

export default function RecentActivity({ movements, isLoading }) {
    return (
        <div className="card-hover overflow-hidden rounded-2xl border border-card-soft bg-white shadow-sm">
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-card-light px-4 py-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-muted">
                    <Activity size={14} strokeWidth={2.2} className="text-brand" />
                </div>
                <div>
                    <h2 className="text-sm font-bold text-[#112D4E]">Actividad Reciente</h2>
                    <p className="text-[11px] text-[#112D4E]/40">
                        {isLoading
                            ? 'Cargando...'
                            : movements.length === 0
                                ? 'Sin movimientos'
                                : `Últimos ${movements.length} movimientos`}
                    </p>
                </div>
            </div>

            {/* Timeline list */}
            <div className="max-h-[260px] overflow-y-auto">
                {isLoading ? (
                    <div className="px-5 py-2">
                        <SkeletonRow />
                    </div>
                ) : movements.length === 0 ? (
                    <EmptyState />
                ) : (
                    <div className="relative px-5">
                        {/* Vertical timeline line */}
                        <div className="absolute left-[2.35rem] top-4 bottom-4 w-px bg-[#E8EDF3]" />

                        {movements.map((movement) => {
                            const { Icon, color, bg, label } = getConfig(movement.type);
                            const productName =
                                movement.variant?.product?.name ?? 'Producto';

                            return (
                                <div
                                    key={movement.id}
                                    className="relative flex items-start gap-3.5 py-3.5"
                                >
                                    {/* Icon on the line */}
                                    <div
                                        className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 bg-white"
                                        style={{ borderColor: `${color}60` }}
                                    >
                                        <div
                                            className="flex h-6 w-6 items-center justify-center rounded-full"
                                            style={{ backgroundColor: bg }}
                                        >
                                            <Icon
                                                size={13}
                                                strokeWidth={2.3}
                                                style={{ color }}
                                            />
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="min-w-0 flex-1 pt-0.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="truncate text-sm font-semibold leading-snug text-[#112D4E]">
                                                {productName}
                                            </p>
                                            <span className="shrink-0 text-[10px] font-medium text-[#112D4E]/35">
                                                {formatDate(movement.movement_date)}
                                            </span>
                                        </div>
                                        <div className="mt-1.5 flex items-center gap-2">
                                            <span
                                                className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                                                style={{ backgroundColor: bg, color }}
                                            >
                                                {label}
                                            </span>
                                            {movement.quantity != null && (
                                                <span className="text-[11px] text-[#112D4E]/40">
                                                    {movement.quantity} u.
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
