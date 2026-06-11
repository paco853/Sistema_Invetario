import React from 'react';
import { ShoppingCart } from 'lucide-react';

function formatDate(dateStr) {
    if (!dateStr) return '';
    try {
        const [y, m, d] = dateStr.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('es-PE', {
            day: '2-digit',
            month: 'short',
        });
    } catch {
        return dateStr;
    }
}

function SkeletonRow() {
    return (
        <div className="flex items-center gap-3 px-5 py-3">
            <div className="h-8 w-8 shrink-0 rounded-full skeleton-shimmer" />
            <div className="flex-1 space-y-1.5">
                <div className="h-3 w-3/4 rounded skeleton-shimmer" />
                <div className="h-2.5 w-1/3 rounded skeleton-shimmer" />
            </div>
            <div className="h-5 w-14 shrink-0 rounded-full skeleton-shimmer" />
        </div>
    );
}

function EmptyState() {
    return (
        <div className="empty-state-enter flex flex-col items-center justify-center px-6 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-muted ring-1 ring-card-soft">
                <ShoppingCart size={20} strokeWidth={1.8} className="text-[#24B1B1]/40" />
            </div>
            <p className="mt-4 text-sm font-bold text-[#112D4E]/45">Sin ventas registradas</p>
            <p className="mt-1 text-xs text-[#112D4E]/28">Las ventas aparecerán aquí.</p>
        </div>
    );
}

export default function LatestSales({ sales, isLoading }) {
    return (
        <div className="card-hover overflow-hidden rounded-2xl border border-card-soft bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-card-light px-4 py-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-muted">
                    <ShoppingCart size={14} strokeWidth={2.2} className="text-[#24B1B1]" />
                </div>
                <div>
                    <h2 className="text-sm font-bold text-[#112D4E]">Últimas Ventas</h2>
                    <p className="text-[11px] text-[#112D4E]/40">
                        {isLoading
                            ? 'Cargando...'
                            : sales.length === 0
                                ? 'Sin ventas recientes'
                                : `${sales.length} venta${sales.length !== 1 ? 's' : ''} recientes`}
                    </p>
                </div>
            </div>

            <div className="max-h-52 divide-y divide-card-soft/40 overflow-y-auto">
                {isLoading ? (
                    <SkeletonRow />
                ) : sales.length === 0 ? (
                    <EmptyState />
                ) : (
                    sales.map((sale) => (
                        <div
                            key={sale.id}
                            className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-bg-softer"
                        >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-muted">
                                <ShoppingCart size={13} strokeWidth={2.3} className="text-[#24B1B1]" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-[#112D4E]">
                                    {sale.variant?.product?.name ?? 'Producto'}
                                </p>
                                <p className="text-[11px] text-[#112D4E]/40">
                                    {formatDate(sale.movement_date)}
                                </p>
                            </div>
                            <span className="shrink-0 rounded-full bg-brand-muted px-2.5 py-0.5 text-xs font-bold text-[#24B1B1]">
                                -{sale.quantity} u.
                            </span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
