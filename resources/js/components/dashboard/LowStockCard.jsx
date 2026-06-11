import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { STOCK_STATUS } from '../../utils/stockStatus';


function SkeletonRow() {
    return (
        <div className="flex items-start gap-4 border-b border-card-soft/40 px-5 py-4">
            <div className="skeleton-shimmer mt-0.5 h-10 w-10 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between gap-3">
                    <div className="skeleton-shimmer h-3.5 w-3/5 rounded" />
                    <div className="skeleton-shimmer h-5 w-16 rounded-full" />
                </div>
                <div className="skeleton-shimmer h-2.5 w-2/5 rounded" />
                <div className="skeleton-shimmer h-2 w-full rounded-full" />
            </div>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="empty-state-enter flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50">
                    <CheckCircle2 size={30} strokeWidth={1.7} className="text-green-400" />
                </div>
                <div className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-white bg-green-400" />
            </div>
            <p className="mt-5 text-sm font-bold text-[#112D4E]">
                Inventario en óptimas condiciones
            </p>
            <p className="mt-1.5 max-w-[200px] text-xs leading-relaxed text-[#112D4E]/40">
                Todas las variantes tienen stock suficiente.
            </p>
        </div>
    );
}

function StockItem({ item }) {
    const isOut = item.status === STOCK_STATUS.OUT_OF_STOCK;

    const variant = [
        item.variant_type && item.variant_value ? `${item.variant_type}: ${item.variant_value}` : null,
        item.color || null,
    ].filter(Boolean).join(' · ');

    return (
        <tr className="border-b border-card-soft/40 last:border-b-0 hover:bg-bg-softer">
            <td className="px-5 py-3">
                <p className="text-[12.5px] font-bold text-[#112D4E]">{item.product}</p>
                {variant && <p className="text-[11px] text-[#112D4E]/45">{variant}</p>}
            </td>
            <td className="px-3 py-3 text-[11px] text-[#112D4E]/50">{item.section ?? '—'}</td>
            <td className="px-3 py-3 text-center">
                <span className={`text-sm font-black tabular-nums ${isOut ? 'text-red-500' : 'text-amber-500'}`}>
                    {item.stock_actual}
                </span>
                <p className="text-[9px] text-[#112D4E]/30">/ {item.stock_minimo} mín</p>
            </td>
            <td className="px-5 py-3">
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${isOut ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                    {item.status}
                </span>
            </td>
        </tr>
    );
}

function SectionHeader({ dot, title, count, pulse }) {
    return (
        <div className="flex items-center gap-2.5 border-b border-card-light px-5 py-3">
            <span className={`h-2 w-2 rounded-full ${dot} ${pulse ?? ''}`} />
            <p className="text-[12px] font-black uppercase tracking-[0.1em] text-[#112D4E]/55">
                {title}
                <span className="ml-1.5 font-normal normal-case text-[#112D4E]/35">({count})</span>
            </p>
        </div>
    );
}

export default function LowStockCard({ items, isLoading }) {
    const agotados = items.filter((x) => x.status === STOCK_STATUS.OUT_OF_STOCK);
    const bajStock = items.filter((x) => x.status === STOCK_STATUS.LOW_STOCK);

    return (
        <div className="card-hover overflow-hidden rounded-2xl border border-card-soft bg-white shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-card-light px-4 py-2.5">
                <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50">
                        <AlertTriangle size={14} strokeWidth={2.2} className="text-amber-500" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-[#112D4E]">Alertas de Stock</h2>
                        <p className="text-[11px] text-[#112D4E]/40">
                            {isLoading
                                ? 'Cargando...'
                                : items.length === 0
                                    ? 'Sin alertas activas'
                                    : `${items.length} variante${items.length !== 1 ? 's' : ''} ${items.length !== 1 ? 'requieren' : 'requiere'} atención`}
                        </p>
                    </div>
                </div>

                {!isLoading && items.length > 0 && (
                    <div className="flex shrink-0 gap-1.5">
                        {agotados.length > 0 && (
                            <div className="flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-red-600">
                                <span className="pulse-red h-1.5 w-1.5 rounded-full bg-red-400" />
                                {agotados.length} agotado{agotados.length !== 1 ? 's' : ''}
                            </div>
                        )}
                        {bajStock.length > 0 && (
                            <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-600">
                                <span className="pulse-amber h-1.5 w-1.5 rounded-full bg-amber-400" />
                                {bajStock.length} bajo stock
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="max-h-[280px] overflow-y-auto">
                {isLoading ? (
                    <SkeletonRow />
                ) : items.length === 0 ? (
                    <EmptyState />
                ) : (
                    <>
                        {/* Agotados */}
                        <SectionHeader dot="bg-red-400" pulse="pulse-red" title="Productos agotados" count={agotados.length} />
                        {agotados.length === 0 ? (
                            <p className="px-5 py-3 text-[12px] text-[#112D4E]/40">No hay productos agotados.</p>
                        ) : (
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-card-light">
                                        {['Producto', 'Sección', 'Stock', 'Estado'].map(h => (
                                            <th key={h} className={`px-${h === 'Producto' || h === 'Estado' ? '5' : '3'} py-2 text-left text-[10px] font-black uppercase tracking-wide text-[#112D4E]/30`}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>{agotados.map(item => <StockItem key={item.id} item={item} />)}</tbody>
                            </table>
                        )}

                        {/* Stock bajo */}
                        <SectionHeader dot="bg-amber-400" pulse="pulse-amber" title="Productos con stock bajo" count={bajStock.length} />
                        {bajStock.length === 0 ? (
                            <p className="px-5 py-3 text-[12px] text-[#112D4E]/40">No hay productos con stock bajo.</p>
                        ) : (
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-card-light">
                                        {['Producto', 'Sección', 'Stock', 'Estado'].map(h => (
                                            <th key={h} className={`px-${h === 'Producto' || h === 'Estado' ? '5' : '3'} py-2 text-left text-[10px] font-black uppercase tracking-wide text-[#112D4E]/30`}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>{bajStock.map(item => <StockItem key={item.id} item={item} />)}</tbody>
                            </table>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
