import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Bell, X, XCircle } from 'lucide-react';
import { inventoryMovementService } from '../../services/inventoryMovementService';
import { isStockAlert, STOCK_STATUS } from '../../utils/stockStatus';

function AlertItem({ item }) {
    const isOut = item.status === STOCK_STATUS.OUT_OF_STOCK;
    const color = isOut ? '#ef4444' : '#f59e0b';
    const Icon = isOut ? XCircle : AlertTriangle;

    const variantLabel = [
        item.variant_type && item.variant_value
            ? `${item.variant_type}: ${item.variant_value}`
            : null,
        item.color || null,
        item.section || null,
    ]
        .filter(Boolean)
        .join(' · ');

    const message = isOut
        ? 'Sin unidades disponibles'
        : item.stock_actual === 1
            ? 'Solo queda 1 unidad disponible'
            : `Solo quedan ${item.stock_actual} unidades disponibles`;

    return (
        <div className="flex items-start gap-3 border-b border-[#F4F7FA] px-4 py-3 transition last:border-b-0 hover:bg-[#FAFAFA]">
            <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${color}18` }}
            >
                <Icon size={14} strokeWidth={2.2} style={{ color }} />
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-bold text-[#112D4E]">
                    {item.product}
                </p>
                {variantLabel && (
                    <p className="truncate text-[10.5px] text-[#112D4E]/40">{variantLabel}</p>
                )}
                <p className="mt-0.5 text-[11px] font-bold" style={{ color }}>{message}</p>
            </div>
        </div>
    );
}

function SkeletonAlert() {
    return (
        <div className="flex items-center gap-3 border-b border-[#F4F7FA] px-4 py-3.5">
            <div className="skeleton-shimmer h-8 w-8 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-1.5">
                <div className="skeleton-shimmer h-3 w-3/4 rounded" />
                <div className="skeleton-shimmer h-2.5 w-1/2 rounded" />
            </div>
            <div className="skeleton-shimmer h-3 w-8 rounded" />
        </div>
    );
}

export default function NotificationBell() {
    const [isOpen, setIsOpen] = useState(false);
    const [alerts, setAlerts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const wrapperRef = useRef(null);

    useEffect(() => {
        inventoryMovementService
            .stock({ per_page: 200 })
            .then((res) => {
                const items = Array.isArray(res) ? res : (res.data ?? []);
                setAlerts(items.filter((x) => isStockAlert(x.status)));
            })
            .catch(() => setAlerts([]))
            .finally(() => setIsLoading(false));
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        function handleOutside(e) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, [isOpen]);

    const agotados = alerts.filter((x) => x.status === STOCK_STATUS.OUT_OF_STOCK);
    const bajStock = alerts.filter((x) => x.status === STOCK_STATUS.LOW_STOCK);
    const hasAlerts = alerts.length > 0;

    return (
        <div className="relative" ref={wrapperRef}>
            {/* Bell button */}
            <button
                type="button"
                aria-label="Notificaciones"
                onClick={() => setIsOpen((v) => !v)}
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                    isOpen
                        ? 'bg-white/15 text-white'
                        : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`}
            >
                <div className={`relative ${hasAlerts && !isLoading ? 'bell-shake' : ''}`}>
                    <Bell size={18} strokeWidth={2} />
                    {!isLoading && hasAlerts && (
                        <span className="badge-pop absolute -right-1 -top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full border border-[#003d3d] bg-[#ef4444] px-0.5 text-[8px] font-black text-white">
                            {alerts.length > 9 ? '9+' : alerts.length}
                        </span>
                    )}
                    {!isLoading && !hasAlerts && (
                        <span className="absolute -right-0.5 -top-0.5 h-[7px] w-[7px] rounded-full border border-[#003d3d] bg-[#24B1B1]/40" />
                    )}
                </div>
            </button>

            {/* Dropdown panel */}
            {isOpen && (
                <div className="dropdown-enter absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#FFE0C5] bg-white shadow-2xl">

                    {/* Panel header */}
                    <div className="flex items-center justify-between bg-gradient-to-r from-[#004d4d] to-[#007979] px-4 py-3">
                        <div className="flex items-center gap-2">
                            <Bell size={13} strokeWidth={2.3} className="text-[#24B1B1]" />
                            <span className="text-[11.5px] font-black uppercase tracking-[0.1em] text-white/80">
                                Notificaciones
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            {hasAlerts && (
                                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/60">
                                    {alerts.length} alerta{alerts.length !== 1 ? 's' : ''}
                                </span>
                            )}
                            <button
                                onClick={() => setIsOpen(false)}
                                className="flex h-5 w-5 items-center justify-center rounded text-white/35 transition hover:text-white"
                            >
                                <X size={13} />
                            </button>
                        </div>
                    </div>

                    {/* Panel body */}
                    <div className="max-h-[340px] overflow-y-auto">
                        {isLoading ? (
                            <>
                                <SkeletonAlert />
                                <SkeletonAlert />
                                <SkeletonAlert />
                            </>
                        ) : !hasAlerts ? (
                            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50">
                                    <Bell size={20} strokeWidth={1.8} className="text-green-400" />
                                </div>
                                <p className="mt-3 text-sm font-bold text-[#112D4E]/60">
                                    Sin alertas activas
                                </p>
                                <p className="mt-1 text-xs text-[#112D4E]/35">
                                    El inventario está en orden.
                                </p>
                            </div>
                        ) : (
                            <>
                                {agotados.length > 0 && (
                                    <div>
                                        <div className="border-b border-[#F4F7FA] bg-red-50 px-4 py-1.5">
                                            <span className="text-[10px] font-black uppercase tracking-[0.1em] text-red-500">
                                                Agotados · {agotados.length}
                                            </span>
                                        </div>
                                        {agotados.map((item) => (
                                            <AlertItem key={item.id} item={item} />
                                        ))}
                                    </div>
                                )}
                                {bajStock.length > 0 && (
                                    <div>
                                        <div className="border-b border-[#F4F7FA] bg-amber-50 px-4 py-1.5">
                                            <span className="text-[10px] font-black uppercase tracking-[0.1em] text-amber-500">
                                                Stock Bajo · {bajStock.length}
                                            </span>
                                        </div>
                                        {bajStock.map((item) => (
                                            <AlertItem key={item.id} item={item} />
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Panel footer */}
                    {hasAlerts && !isLoading && (
                        <div className="border-t border-[#F0F4F8] bg-[#FFF8F2] px-4 py-2.5 text-center">
                            <span className="text-[10.5px] text-[#112D4E]/35">
                                Ve a <span className="font-bold text-[#112D4E]/55">Inventario</span> para gestionar el stock
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
