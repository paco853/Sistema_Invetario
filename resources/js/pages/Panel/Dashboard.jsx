import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    AlertTriangle,
    CheckCircle2,
    Package,
    TrendingUp,
    XCircle,
} from 'lucide-react';
import { clearInventoryCache, inventoryMovementService } from '../../services/inventoryMovementService';
import LowStockCard from '../../components/dashboard/LowStockCard';
import RecentActivity from '../../components/dashboard/RecentActivity';
import LatestSales from '../../components/dashboard/LatestSales';
import MonthlySalesChart from '../../components/dashboard/MonthlySalesChart';
import TopProducts from '../../components/dashboard/TopProducts';
import InventoryCharts from '../../components/dashboard/InventoryCharts';
import { isStockAlert, STOCK_STATUS } from '../../utils/stockStatus';

let dashboardSnapshot = null;
let dashboardInflight = null;

const KPI_CONFIG = [
    { key: 'total',      label: 'VARIANTES', desc: 'En inventario',       color: '#24B1B1', icon: Package },
    { key: 'lowStock',   label: 'STOCK BAJO', desc: 'Requieren reposicion', color: '#fbbf24', icon: AlertTriangle },
    { key: 'outOfStock', label: 'AGOTADOS',   desc: 'Sin stock disponible', color: '#f87171', icon: XCircle },
    { key: 'inStock',    label: 'EN STOCK',   desc: 'Stock normal',         color: '#4ade80', icon: CheckCircle2 },
    { key: 'ingresos',   label: 'INGRESOS',   desc: 'Este mes (ventas)',    color: '#34d399', icon: TrendingUp, format: 'currency' },
];

function useCountUp(target, duration = 650) {
    const [value, setValue] = useState(0);
    const frameRef = useRef(null);
    const startRef = useRef(null);
    const prevTarget = useRef(null);

    useEffect(() => {
        if (prevTarget.current === target) return;
        prevTarget.current = target;
        startRef.current = null;
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
        if (target === 0) { setValue(0); return; }

        const step = (ts) => {
            if (!startRef.current) startRef.current = ts;
            const p = Math.min((ts - startRef.current) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setValue(Math.round(target * eased));
            if (p < 1) frameRef.current = requestAnimationFrame(step);
        };
        frameRef.current = requestAnimationFrame(step);
        return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
    }, [target, duration]);

    return value;
}

function KpiCard({ cfg, rawValue, isLoading }) {
    const { label, desc, color, icon: Icon, format } = cfg;
    const animated = useCountUp(format === 'currency' ? 0 : rawValue);

    return (
        <div className="flex flex-col gap-0.5">
            {isLoading ? (
                <div className="animate-pulse space-y-2">
                    <div className="h-2.5 w-16 rounded bg-white/10" />
                    <div className="h-7 w-10 rounded-lg bg-white/10" />
                    <div className="h-2 w-20 rounded bg-white/10" />
                </div>
            ) : (
                <>
                    <div className="flex items-center gap-1">
                        <Icon size={10} strokeWidth={2.5} style={{ color, opacity: 0.7 }} />
                        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/55">{label}</p>
                    </div>
                    <p
                        className="font-black leading-none tabular-nums"
                        style={{
                            color,
                            fontSize: format === 'currency' ? '1.15rem' : '1.75rem',
                        }}
                    >
                        {format === 'currency'
                            ? `Bs ${Number(rawValue).toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
                            : animated}
                    </p>
                    <p className="text-[9.5px] leading-tight text-white/38">{desc}</p>
                </>
            )}
        </div>
    );
}

const makeSnapshot = ([stockResult, movementsResult]) => {
    const rawMovements = Array.isArray(movementsResult)
        ? movementsResult
        : (movementsResult?.data ?? []);
    return { stockData: stockResult.data ?? [], movements: rawMovements };
};

export default function Dashboard() {
    const [stockData, setStockData]       = useState(() => dashboardSnapshot?.stockData ?? []);
    const [movements, setMovements]       = useState(() => dashboardSnapshot?.movements ?? []);
    const [isLoading, setIsLoading]       = useState(() => !dashboardSnapshot);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError]               = useState(null);
    const mountedRef                      = useRef(false);

    const applySnapshot = useCallback((snapshot) => {
        setStockData(snapshot.stockData);
        setMovements(snapshot.movements);
    }, []);

    const loadData = useCallback(async (force = false) => {
        const hasVisibleData = stockData.length > 0 || movements.length > 0 || dashboardSnapshot;
        if (hasVisibleData) setIsRefreshing(true);
        else                setIsLoading(true);
        setError(null);

        try {
            if (force) clearInventoryCache();
            if (!dashboardInflight || force) {
                dashboardInflight = Promise.all([
                    inventoryMovementService.stock({ per_page: 200 }),
                    inventoryMovementService.list(),
                ])
                    .then((results) => {
                        const snapshot = makeSnapshot(results);
                        dashboardSnapshot = snapshot;
                        dashboardInflight = null;
                        return snapshot;
                    })
                    .catch((err) => { dashboardInflight = null; throw err; });
            }
            applySnapshot(await dashboardInflight);
        } catch {
            setError('No se pudo cargar la informacion del dashboard.');
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [applySnapshot, movements.length, stockData.length]);

    useEffect(() => {
        if (mountedRef.current) return;
        mountedRef.current = true;
        if (dashboardSnapshot) applySnapshot(dashboardSnapshot);
        loadData();
    }, [applySnapshot, loadData]);

    const lowStockItems = useMemo(
        () => stockData.filter((item) => isStockAlert(item.status)),
        [stockData]
    );
    const latestSales = useMemo(
        () => movements.filter((m) => m.type === 'Salida por venta').slice(0, 6),
        [movements]
    );
    const recentMovements = useMemo(() => movements.slice(0, 10), [movements]);

    const monthlySales = useMemo(() => {
        const sales  = movements.filter((m) => m.type === 'Salida por venta');
        const byMonth = {};
        sales.forEach((m) => {
            if (!m.movement_date) return;
            const [y, mo] = m.movement_date.split('-');
            const key = `${y}-${mo}`;
            if (!byMonth[key]) byMonth[key] = { units: 0, revenue: 0 };
            byMonth[key].units   += Number(m.quantity) || 0;
            byMonth[key].revenue += (Number(m.variant?.sale_price ?? 0)) * (Number(m.quantity) || 0);
        });
        const now = new Date();
        return Array.from({ length: 12 }, (_, i) => {
            const d   = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
            const y   = d.getFullYear();
            const mo  = String(d.getMonth() + 1).padStart(2, '0');
            const key = `${y}-${mo}`;
            const label = d.toLocaleDateString('es-PE', { month: 'short', year: '2-digit' }).replace('.', '');
            return { key, label, units: byMonth[key]?.units || 0, revenue: byMonth[key]?.revenue || 0 };
        });
    }, [movements]);

    const topProducts = useMemo(() => {
        const sales = movements.filter((m) => m.type === 'Salida por venta');
        const byProduct = {};
        sales.forEach((m) => {
            const name = m.variant?.product?.name ?? 'Producto';
            byProduct[name] = (byProduct[name] || 0) + (Number(m.quantity) || 0);
        });
        return Object.entries(byProduct)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, total]) => ({ name, total }));
    }, [movements]);

    const stockByCategory = useMemo(() => {
        const cats = {};
        stockData.forEach((item) => {
            const cat = item.category ?? 'Sin categoría';
            if (!cats[cat]) cats[cat] = { name: cat, total: 0 };
            cats[cat].total += Number(item.stock_actual) || 0;
        });
        return Object.values(cats).sort((a, b) => b.total - a.total);
    }, [stockData]);

    const stockSummary = useMemo(() => ({
        inStock:    stockData.filter((x) => x.status === STOCK_STATUS.IN_STOCK).length,
        lowStock:   stockData.filter((x) => x.status === STOCK_STATUS.LOW_STOCK).length,
        outOfStock: stockData.filter((x) => x.status === STOCK_STATUS.OUT_OF_STOCK).length,
    }), [stockData]);

    const ingresosDelMes = useMemo(() => {
        const now = new Date();
        const ym  = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        return movements
            .filter((m) => m.type === 'Salida por venta' && m.movement_date?.startsWith(ym))
            .reduce((sum, m) => sum + (Number(m.variant?.sale_price ?? 0) * (Number(m.quantity) || 0)), 0);
    }, [movements]);

    const kpiValues = useMemo(() => ({
        total:      stockData.length,
        lowStock:   stockData.filter((x) => x.status === STOCK_STATUS.LOW_STOCK).length,
        outOfStock: stockData.filter((x) => x.status === STOCK_STATUS.OUT_OF_STOCK).length,
        inStock:    stockData.filter((x) => x.status === STOCK_STATUS.IN_STOCK).length,
        ingresos:   ingresosDelMes,
    }), [stockData, ingresosDelMes]);

    return (
        <div className="space-y-3">

            {/* ── FILA 1: Hero + KPIs ── */}
            <div className="fade-up fade-up-1 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#003333] via-[#005757] to-[#007979] px-5 py-4 shadow-lg">
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage:
                            'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
                        backgroundSize: '32px 32px',
                    }}
                />
                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                    {/* Título */}
                    <div className="shrink-0 sm:border-r sm:border-white/10 sm:pr-6">
                        <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#24B1B1]/80">
                            Tienda Deportiva Verito
                        </p>
                        <h1 className="mt-0.5 text-[1.25rem] font-black leading-none tracking-tight text-white">
                            Panel de Control
                        </h1>
                    </div>
                    {/* KPIs */}
                    <div className="grid grid-cols-3 gap-x-5 gap-y-3 sm:flex sm:flex-1 sm:gap-0 sm:divide-x sm:divide-white/10">
                        {KPI_CONFIG.map((cfg, i) => (
                            <div key={cfg.key} className={i > 0 ? 'sm:pl-5' : ''}>
                                <KpiCard cfg={cfg} rawValue={kpiValues[cfg.key]} isLoading={isLoading} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── ERROR ── */}
            {error && (
                <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => loadData(true)}
                        className="ml-4 shrink-0 font-semibold underline hover:no-underline"
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {/* ── FILA 2: Ingresos mensuales + Productos más vendidos ── */}
            <div className="fade-up fade-up-2 grid grid-cols-1 gap-3 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <MonthlySalesChart data={monthlySales} isLoading={isLoading} />
                </div>
                <div>
                    <TopProducts products={topProducts} isLoading={isLoading} />
                </div>
            </div>

            {/* ── FILA 3: Stock por categoría + Estado del inventario ── */}
            <div className="fade-up fade-up-3">
                <InventoryCharts
                    stockByCategory={stockByCategory}
                    stockSummary={stockSummary}
                    stockData={stockData}
                    isLoading={isLoading}
                />
            </div>

            {/* ── FILA 4+5: Alertas + Ventas + Actividad ── */}
            <div className="fade-up fade-up-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <LowStockCard items={lowStockItems} isLoading={isLoading} />
                </div>
                <div className="flex flex-col gap-3">
                    <LatestSales  sales={latestSales}        isLoading={isLoading} />
                    <RecentActivity movements={recentMovements} isLoading={isLoading} />
                </div>
            </div>

        </div>
    );
}
