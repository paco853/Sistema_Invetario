import axios from 'axios';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import {
    Award,
    BarChart2,
    CalendarDays,
    ChevronDown,
    Download,
    DollarSign,
    Eye,
    FileSpreadsheet,
    FileText,
    ImageOff,
    Package,
    ShoppingBag,
    TrendingUp,
    X,
} from 'lucide-react';
import { inventoryMovementService } from '../../services/inventoryMovementService';
import { formatMoney } from '../../utils/formatMoney';
import { STOCK_STATUS } from '../../utils/stockStatus';

// ── Constants ────────────────────────────────────────────────────────────────

const PERIODS = [
    { key: 'dia',   label: 'Día' },
    { key: 'mes',   label: 'Mes' },
    { key: 'año',   label: 'Año' },
    { key: 'rango', label: 'Rango' },
    { key: 'todo',  label: 'Todo' },
];

const TABS = [
    { key: 'ventas',     label: 'Ventas' },
    { key: 'productos',  label: 'Productos' },
    { key: 'inventario', label: 'Inventario' },
];

const S = 'Bs';

// ── Helpers ──────────────────────────────────────────────────────────────────

const pad = (v) => String(v).padStart(2, '0');
const _now = new Date();
const currentDate  = `${_now.getFullYear()}-${pad(_now.getMonth() + 1)}-${pad(_now.getDate())}`;
const currentMonth = `${_now.getFullYear()}-${pad(_now.getMonth() + 1)}`;
const currentYear  = String(_now.getFullYear());

function monthRange(mv) {
    if (!mv) return null;
    const [y, m] = mv.split('-').map(Number);
    if (!y || !m) return null;
    const last = new Date(y, m, 0).getDate();
    return { from: `${y}-${pad(m)}-01`, to: `${y}-${pad(m)}-${pad(last)}` };
}

function getDateRange(period, f) {
    if (period === 'dia')   return f.date  ? { from: f.date, to: f.date } : null;
    if (period === 'mes')   return monthRange(f.month);
    if (period === 'año')   return f.year  ? { from: `${f.year}-01-01`, to: `${f.year}-12-31` } : null;
    if (period === 'rango') return (f.from && f.to) ? { from: f.from, to: f.to } : null;
    return null;
}

function fmtDate(d) {
    if (!d) return '—';
    const [y, mo, day] = d.split('-');
    return `${day}/${mo}/${y}`;
}

function fm(v) { return formatMoney(v, S); }

function downloadCSV(rows, name) {
    const csv = rows.map((r) =>
        r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `${name}.csv`; a.click();
    URL.revokeObjectURL(url);
}

function makeHBarOption(items, valueKey, fmtVal, barColor = '#24B1B1') {
    if (!items || items.length === 0) return null;
    const rev = [...items].reverse();
    return {
        tooltip: {
            trigger: 'axis',
            backgroundColor: '#003d3d',
            borderColor: 'transparent',
            borderRadius: 8,
            padding: [6, 10],
            textStyle: { color: '#fff', fontSize: 11 },
            formatter: (p) => `${p[0].name}<br/><b>${fmtVal(p[0].value)}</b>`,
        },
        grid: { left: 16, right: 72, top: 8, bottom: 8, containLabel: true },
        xAxis: { type: 'value', axisLabel: { fontSize: 9, color: '#94a3b8' }, splitLine: { lineStyle: { color: '#f1f5f9' } } },
        yAxis: { type: 'category', data: rev.map((p) => p.name), axisLabel: { fontSize: 10, color: '#334155', width: 115, overflow: 'truncate' } },
        series: [{
            type: 'bar',
            data: rev.map((p) => p[valueKey]),
            itemStyle: { color: barColor, borderRadius: [0, 4, 4, 0] },
            label: { show: true, position: 'right', formatter: (p) => fmtVal(p.value), fontSize: 9, color: '#64748b' },
            barMaxWidth: 26,
        }],
    };
}

// ── Sub-components ───────────────────────────────────────────────────────────

function FilterInput({ icon: Icon = CalendarDays, type = 'date', value, onChange, label, extra = '' }) {
    return (
        <label className={`flex h-10 items-center gap-2 rounded-xl border border-[#FFE0C5] bg-white px-3 shadow-sm ${extra}`}>
            <Icon size={15} strokeWidth={2} className="shrink-0 text-[#24B1B1]" />
            <span className="shrink-0 text-[10px] font-black uppercase tracking-wide text-[#112D4E]/40">{label}</span>
            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-full min-w-0 bg-transparent text-[12px] font-bold text-[#112D4E] outline-none"
            />
        </label>
    );
}

function SectionTitle({ title, sub }) {
    return (
        <div className="border-b border-[#FFF8F2] px-5 py-3.5">
            <p className="text-[12px] font-black uppercase tracking-[0.1em] text-[#112D4E]/55">
                {title}
                {sub && <span className="ml-2 font-normal normal-case text-[#112D4E]/35">{sub}</span>}
            </p>
        </div>
    );
}

function Skel({ h = 'h-52' }) {
    return <div className={`${h} animate-pulse rounded-xl bg-[#FFF8F2]`} />;
}

function Empty({ text = 'Sin datos en este período' }) {
    return <div className="flex items-center justify-center py-10 text-sm text-[#112D4E]/35">{text}</div>;
}

function ChartCard({ title, isLoading, isEmpty, emptyText, children, h = '220px', className = '' }) {
    return (
        <div className={`overflow-hidden rounded-2xl border border-[#FFE0C5] bg-white shadow-sm ${className}`}>
            <SectionTitle title={title} />
            <div className="p-5">
                {isLoading  ? <Skel h="h-52" /> :
                 isEmpty    ? <div className="flex items-center justify-center text-sm text-[#112D4E]/35" style={{ height: h }}>{emptyText ?? 'Sin datos'}</div> :
                 children}
            </div>
        </div>
    );
}

// ── Main component ───────────────────────────────────────────────────────────

export default function Reportes() {
    const [movements, setMovements]   = useState([]);
    const [stockData, setStockData]   = useState([]);
    const [isLoading, setIsLoading]   = useState(true);
    const [period, setPeriod]         = useState('todo');
    const [dateFilter, setDateFilter] = useState({ date: currentDate, month: currentMonth, year: currentYear, from: currentDate, to: currentDate });
    const [tab, setTab]               = useState('ventas');
    const [exportOpen, setExportOpen] = useState(false);
    const [selectedSale, setSelectedSale] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const exportRef                   = useRef(null);

    useEffect(() => {
        if (!exportOpen) return;
        const h = (e) => { if (exportRef.current && !exportRef.current.contains(e.target)) setExportOpen(false); };
        document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, [exportOpen]);

    useEffect(() => {
        Promise.all([
            inventoryMovementService.list(),
            inventoryMovementService.stock({ per_page: 200 }),
        ])
            .then(([movRes, stockRes]) => {
                setMovements(Array.isArray(movRes) ? movRes : (movRes?.data ?? []));
                setStockData(stockRes.data ?? []);
            })
            .catch(() => {})
            .finally(() => setIsLoading(false));
    }, []);

    // ── Computed ──────────────────────────────────────────────────────────────

    const dateRange = useMemo(() => getDateRange(period, dateFilter), [period, dateFilter]);

    const filteredMovements = useMemo(() => {
        if (!dateRange) return movements;
        return movements.filter((m) => m.movement_date && m.movement_date >= dateRange.from && m.movement_date <= dateRange.to);
    }, [movements, dateRange]);

    const salesMovements = useMemo(
        () => filteredMovements.filter((m) => m.type === 'Salida por venta'),
        [filteredMovements]
    );

    const totalRevenue = useMemo(
        () => salesMovements.reduce((s, m) => s + Number(m.variant?.sale_price ?? 0) * (Number(m.quantity) || 0), 0),
        [salesMovements]
    );
    const totalProfit = useMemo(
        () => salesMovements.reduce((s, m) => {
            const salePrice = Number(m.variant?.sale_price ?? 0);
            const purchasePrice = Number(m.variant?.purchase_price ?? 0);
            const qty = Number(m.quantity) || 0;
            return s + ((salePrice - purchasePrice) * qty);
        }, 0),
        [salesMovements]
    );
    const totalUnits = useMemo(
        () => salesMovements.reduce((s, m) => s + (Number(m.quantity) || 0), 0),
        [salesMovements]
    );
    const salesCount = salesMovements.length;

    const periodLabel = useMemo(() => {
        if (period === 'dia') return fmtDate(dateFilter.date);
        if (period === 'mes' && dateFilter.month) {
            const [y, m] = dateFilter.month.split('-');
            const d = new Date(Number(y), Number(m) - 1, 1);
            const s = d.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
            return s.charAt(0).toUpperCase() + s.slice(1);
        }
        if (period === 'año') return dateFilter.year;
        if (period === 'rango' && dateFilter.from && dateFilter.to) return `${fmtDate(dateFilter.from)} — ${fmtDate(dateFilter.to)}`;
        return 'Histórico';
    }, [period, dateFilter]);

    const salesChartTitle = useMemo(() => {
        if (period === 'dia')   return `Ventas del día — ${periodLabel}`;
        if (period === 'mes')   return `Ingresos por día — ${periodLabel}`;
        if (period === 'año')   return `Ingresos por mes — ${periodLabel}`;
        if (period === 'rango') return `Ingresos — ${periodLabel}`;
        return 'Ingresos históricos';
    }, [period, periodLabel]);

    const salesChartData = useMemo(() => {
        const byDay = period === 'dia' || period === 'mes' || period === 'rango';
        const buckets = {};
        salesMovements.forEach((m) => {
            if (!m.movement_date) return;
            const parts = m.movement_date.split('-');
            const key   = byDay ? m.movement_date.slice(0, 10) : `${parts[0]}-${parts[1]}`;
            if (!buckets[key]) buckets[key] = { revenue: 0, units: 0, count: 0 };
            buckets[key].revenue += Number(m.variant?.sale_price ?? 0) * (Number(m.quantity) || 0);
            buckets[key].units   += Number(m.quantity) || 0;
            buckets[key].count   += 1;
        });
        return Object.entries(buckets)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, data]) => {
                let label = key;
                if (!byDay) {
                    const d = new Date(`${key}-01`);
                    label = d.toLocaleDateString('es-PE', { month: 'short', year: '2-digit' }).replace('.', '');
                } else {
                    const [, mo, day] = key.split('-');
                    label = `${day}/${mo}`;
                }
                return { key, label, ...data };
            });
    }, [salesMovements, period]);

    const allProductStats = useMemo(() => {
        const catMap = {};
        movements.forEach((m) => {
            const n = m.variant?.product?.name;
            const c = m.variant?.product?.category?.nombre;
            if (n && c) catMap[n] = c;
        });
        const map = {};
        salesMovements.forEach((m) => {
            const name     = m.variant?.product?.name ?? 'Producto';
            const category = m.variant?.product?.category?.nombre ?? catMap[name] ?? 'Sin categoría';
            if (!map[name]) map[name] = { name, category, units: 0, revenue: 0, profit: 0, stock: null };
            const qty = Number(m.quantity) || 0;
            const salePrice = Number(m.variant?.sale_price ?? 0);
            const purchasePrice = Number(m.variant?.purchase_price ?? 0);
            map[name].units   += qty;
            map[name].revenue += salePrice * qty;
            map[name].profit  += (salePrice - purchasePrice) * qty;
            if (map[name].category === 'Sin categoría' && category !== 'Sin categoría') map[name].category = category;
        });
        stockData.forEach((item) => {
            if (map[item.product]) {
                map[item.product].stock = (map[item.product].stock ?? 0) + (Number(item.stock_actual) || 0);
            }
        });
        return Object.values(map);
    }, [movements, salesMovements, stockData]);

    const topByUnits   = useMemo(() => [...allProductStats].sort((a, b) => b.units   - a.units).slice(0, 10),   [allProductStats]);
    const topByRevenue = useMemo(() => [...allProductStats].sort((a, b) => b.revenue - a.revenue).slice(0, 10), [allProductStats]);
    const topByProfit  = useMemo(() => [...allProductStats].sort((a, b) => b.profit  - a.profit).slice(0, 10),  [allProductStats]);

    // Map product name → variant details (brand, material, color, image, sale_price) from sales movements
    const productVariantsMap = useMemo(() => {
        const map = {};
        salesMovements.forEach((m) => {
            const name = m.variant?.product?.name;
            if (!name) return;
            if (!map[name]) map[name] = {};
            const v   = m.variant;
            const key = v?.id ?? `${v?.variant_type}-${v?.variant_value}-${v?.color}`;
            if (!map[name][key]) {
                map[name][key] = {
                    key,
                    variantType:  v?.variant_type  ?? null,
                    variantValue: v?.variant_value ?? null,
                    brand:        v?.brand || v?.product?.brand || null,
                    material:     v?.material || v?.product?.material || null,
                    color:        v?.color ?? null,
                    imageUrl:     v?.image_url || v?.product?.image_url || null,
                    salePrice:    Number(v?.sale_price ?? 0),
                    unitsSold:    0,
                    revenue:      0,
                };
            }
            const qty = Number(m.quantity) || 0;
            map[name][key].unitsSold += qty;
            map[name][key].revenue   += Number(v?.sale_price ?? 0) * qty;
        });
        // Convert inner objects to sorted arrays (most sold first)
        return Object.fromEntries(
            Object.entries(map).map(([name, variants]) => [
                name,
                Object.values(variants).sort((a, b) => b.unitsSold - a.unitsSold),
            ])
        );
    }, [salesMovements]);
    const productTable = useMemo(() => [...allProductStats].sort((a, b) => b.units   - a.units).slice(0, 20),   [allProductStats]);
    const productCount = allProductStats.length;

    const stockSummary = useMemo(() => ({
        inStock:    stockData.filter((x) => x.status === STOCK_STATUS.IN_STOCK).length,
        lowStock:   stockData.filter((x) => x.status === STOCK_STATUS.LOW_STOCK).length,
        outOfStock: stockData.filter((x) => x.status === STOCK_STATUS.OUT_OF_STOCK).length,
    }), [stockData]);

    const totalStock      = useMemo(() => stockData.reduce((s, x) => s + (Number(x.stock_actual) || 0), 0), [stockData]);
    const outOfStockItems = useMemo(() => stockData.filter((x) => x.status === STOCK_STATUS.OUT_OF_STOCK), [stockData]);
    const lowStockItems   = useMemo(() => stockData.filter((x) => x.status === STOCK_STATUS.LOW_STOCK),    [stockData]);

    const productCategoryMap = useMemo(() => {
        const map = {};
        movements.forEach((m) => {
            const name = m.variant?.product?.name;
            const cat  = m.variant?.product?.category?.nombre;
            if (name && cat) map[name] = cat;
        });
        return map;
    }, [movements]);

    const stockByCategory = useMemo(() => {
        const cats = {};
        stockData.forEach((item) => {
            const cat = productCategoryMap[item.product] ?? 'Sin categoría';
            if (!cats[cat]) cats[cat] = { name: cat, total: 0 };
            cats[cat].total += Number(item.stock_actual) || 0;
        });
        return Object.values(cats).sort((a, b) => b.total - a.total);
    }, [stockData, productCategoryMap]);

    // ── ECharts options ───────────────────────────────────────────────────────

    const salesChartOption = useMemo(() => ({
        tooltip: {
            trigger: 'axis',
            backgroundColor: '#003d3d',
            borderColor: 'transparent',
            borderRadius: 8,
            padding: [8, 12],
            textStyle: { color: '#fff', fontSize: 11 },
            formatter: (params) => {
                const d = salesChartData[params[0].dataIndex];
                if (!d) return params[0].axisValue;
                return [
                    `<span style="font-weight:700">${params[0].axisValue}</span>`,
                    `Ingresos: <b>${fm(d.revenue)}</b>`,
                    `Unidades: <b>${d.units}</b>`,
                    `Registros: <b>${d.count}</b>`,
                ].join('<br/>');
            },
        },
        grid: { left: 16, right: 16, top: 16, bottom: 36, containLabel: true },
        xAxis: {
            type: 'category',
            data: salesChartData.map((d) => d.label),
            axisLabel: { fontSize: 10, color: '#94a3b8' },
            axisLine: { show: false },
            axisTick: { show: false },
        },
        yAxis: {
            type: 'value',
            axisLabel: { fontSize: 9, color: '#94a3b8', formatter: (v) => v >= 1000 ? `${S} ${(v / 1000).toFixed(1)}k` : `${S} ${v}` },
            splitLine: { lineStyle: { color: '#f4f7fa' } },
        },
        series: [{
            type: 'bar',
            data: salesChartData.map((d) => d.revenue),
            itemStyle: { color: '#24B1B1', borderRadius: [4, 4, 0, 0] },
            emphasis: { itemStyle: { color: '#1a9a9a' } },
            barMaxWidth: 44,
            showBackground: true,
            backgroundStyle: { color: '#F1F5F9', borderRadius: [4, 4, 0, 0] },
            label: {
                show: true,
                position: 'top',
                formatter: (p) => p.value > 0 ? `${S} ${Number(p.value).toFixed(0)}` : '',
                fontSize: 9,
                color: '#24B1B1',
                fontWeight: 'bold',
            },
        }],
    }), [salesChartData]);

    const topByUnitsOption   = useMemo(() => makeHBarOption(topByUnits,      'units',   (v) => `${v} ${v === 1 ? 'unidad' : 'unidades'}`),  [topByUnits]);
    const topByRevenueOption = useMemo(() => makeHBarOption(topByRevenue,    'revenue', (v) => fm(v), '#007979'),                             [topByRevenue]);
    const stockByCatOption   = useMemo(() => makeHBarOption(stockByCategory, 'total',   (v) => `${v} u.`),                                   [stockByCategory]);

    const stockDonutOption = useMemo(() => ({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { orient: 'vertical', right: 8, top: 'center', textStyle: { fontSize: 11, color: '#334155' } },
        series: [{
            type: 'pie',
            radius: ['45%', '70%'],
            center: ['38%', '50%'],
            data: [
                { value: stockSummary.inStock,    name: 'En stock',   itemStyle: { color: '#4ade80' } },
                { value: stockSummary.lowStock,   name: 'Stock bajo', itemStyle: { color: '#fbbf24' } },
                { value: stockSummary.outOfStock, name: 'Agotado',    itemStyle: { color: '#f87171' } },
            ].filter((d) => d.value > 0),
            label: { show: false },
            emphasis: { label: { show: true, fontSize: 12, fontWeight: 'bold' } },
        }],
    }), [stockSummary]);

    // ── Export ────────────────────────────────────────────────────────────────

    function handleExportExcel() {
        setExportOpen(false);
        if (tab === 'ventas') {
            const h = ['Fecha', 'Producto', 'Variante', 'Cantidad', 'Compra unit. (Bs)', 'Venta unit. (Bs)', 'Total venta (Bs)', 'Ganancia (Bs)', 'Método de pago'];
            const r = salesMovements.map((m) => {
                const sale = Number(m.variant?.sale_price ?? 0), purchase = Number(m.variant?.purchase_price ?? 0), q = Number(m.quantity) || 0;
                return [m.movement_date ?? '', m.variant?.product?.name ?? '', m.variant?.variant_type ? `${m.variant.variant_type}: ${m.variant.variant_value ?? ''}` : '', q, purchase.toFixed(2), sale.toFixed(2), (sale * q).toFixed(2), ((sale - purchase) * q).toFixed(2), m.payment_method ?? '—'];
            });
            downloadCSV([h, ...r], `ventas_${period}_${periodLabel}`);
        } else if (tab === 'productos') {
            const h = ['#', 'Producto', 'Categoría', 'Unidades vendidas', 'Ingreso total (Bs)', 'Ganancia (Bs)', 'Stock actual'];
            const r = productTable.map((p, i) => [i + 1, p.name, p.category, p.units, p.revenue.toFixed(2), p.profit.toFixed(2), p.stock ?? '—']);
            downloadCSV([h, ...r], `productos_${period}_${periodLabel}`);
        } else {
            const h = ['Producto', 'Variante', 'Categoría', 'Marca', 'Material', 'Color', 'Stock actual', 'Stock mínimo', 'Estado', 'Sección'];
            const r = stockData.map((item) => [
                item.product,
                item.variant_type ? `${item.variant_type}: ${item.variant_value ?? ''}` : '—',
                productCategoryMap[item.product] ?? '—',
                item.brand ?? '—',
                item.material ?? '—',
                item.color ?? '—',
                item.stock_actual,
                item.stock_minimo,
                item.status,
                item.section ?? '—',
            ]);
            downloadCSV([h, ...r], 'inventario');
        }
    }

    async function handleExportPDF() {
        setExportOpen(false);
        if (tab === 'ventas') {
            try {
                const params = {};
                if (dateRange) { params.date_from = dateRange.from; params.date_to = dateRange.to; }
                const res = await axios.get('/api/reports/pdf/ventas', { params, responseType: 'blob' });
                const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
                const a   = document.createElement('a');
                a.href = url;
                a.download = `ventas_${period}_${periodLabel}.pdf`;
                a.click();
                URL.revokeObjectURL(url);
            } catch {
                alert('No se pudo generar el PDF. Intenta de nuevo.');
            }
            return;
        }
        if (tab === 'productos') {
            try {
                const params = {};
                if (dateRange) { params.date_from = dateRange.from; params.date_to = dateRange.to; }
                const res = await axios.get('/api/reports/pdf/productos', { params, responseType: 'blob' });
                const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
                const a   = document.createElement('a');
                a.href = url;
                a.download = `productos_${period}_${periodLabel}.pdf`;
                a.click();
                URL.revokeObjectURL(url);
            } catch {
                alert('No se pudo generar el PDF. Intenta de nuevo.');
            }
            return;
        }
        try {
            const res = await axios.get('/api/reports/pdf/inventario', { responseType: 'blob' });
            const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = 'inventario.pdf';
            a.click();
            URL.revokeObjectURL(url);
        } catch {
            alert('No se pudo generar el PDF de inventario. Intenta de nuevo.');
        }
    }

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <div className="space-y-5">

            {/* ── Header ──────────────────────────────────────────────────── */}
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#FFE0C5] pb-4">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#24B1B1]">
                        Tienda Deportiva Verito
                    </p>
                    <h1 className="mt-1 text-[22px] font-black leading-none tracking-tight text-[#112D4E]">
                        Reportes y Estadísticas
                    </h1>
                </div>
            </div>

            {/* ── Sticky controls bar ─────────────────────────────────────── */}
            <div className="sticky top-0 z-20 -mx-6 border-b border-[#FFE0C5] bg-white/95 px-6 py-2.5 shadow-sm backdrop-blur-sm">
                <div className="flex flex-wrap items-center justify-center gap-2">
                    <div className="relative" ref={exportRef}>
                        <button
                            type="button"
                            onClick={() => setExportOpen((v) => !v)}
                            className="flex h-10 items-center gap-2 rounded-xl border border-[#FFE0C5] bg-white px-3 text-[12px] font-bold text-[#112D4E]/70 shadow-sm transition hover:border-[#24B1B1]/50 hover:text-[#112D4E]"
                        >
                            <Download size={15} strokeWidth={2.2} className="text-[#64748b]" />
                            Exportar
                            <ChevronDown size={13} strokeWidth={2.4} className={`text-[#64748b] transition ${exportOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {exportOpen && (
                            <div className="absolute left-0 top-12 z-30 w-44 overflow-hidden rounded-xl border border-[#E3EAF2] bg-white py-1.5 shadow-xl">
                                <button type="button" onClick={handleExportPDF}
                                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[12px] font-semibold text-[#112D4E]/70 transition hover:bg-[#FFF8F2] hover:text-[#112D4E]">
                                    <FileText size={15} strokeWidth={2.2} className="text-red-500" />
                                    Descargar PDF
                                </button>
                                <button type="button" onClick={handleExportExcel}
                                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[12px] font-semibold text-[#112D4E]/70 transition hover:bg-[#FFF8F2] hover:text-[#112D4E]">
                                    <FileSpreadsheet size={15} strokeWidth={2.2} className="text-emerald-500" />
                                    Descargar Excel
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-1 rounded-xl border border-[#FFE0C5] bg-[#FFF8F2] p-1">
                        {PERIODS.map(({ key, label }) => (
                            <button key={key} type="button" onClick={() => setPeriod(key)}
                                className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${period === key ? 'bg-[#007979] text-white shadow-sm' : 'text-[#112D4E]/55 hover:bg-white hover:text-[#112D4E]'}`}>
                                {label}
                            </button>
                        ))}
                    </div>

                    {period === 'dia' && (
                        <FilterInput label="Fecha" value={dateFilter.date}
                            onChange={(v) => setDateFilter((p) => ({ ...p, date: v }))} />
                    )}
                    {period === 'mes' && (
                        <FilterInput label="Mes" type="month" value={dateFilter.month}
                            onChange={(v) => setDateFilter((p) => ({ ...p, month: v }))} />
                    )}
                    {period === 'año' && (
                        <FilterInput label="Año" type="number" value={dateFilter.year}
                            onChange={(v) => setDateFilter((p) => ({ ...p, year: v }))} extra="[&_input]:w-14" />
                    )}
                    {period === 'rango' && (
                        <>
                            <FilterInput label="Desde" value={dateFilter.from}
                                onChange={(v) => setDateFilter((p) => ({ ...p, from: v }))} />
                            <FilterInput label="Hasta" value={dateFilter.to}
                                onChange={(v) => setDateFilter((p) => ({ ...p, to: v }))} />
                        </>
                    )}
                </div>
            </div>
            {/* ── Tab nav ──────────────────────────────────────────────────── */}
            <div className="flex gap-1 border-b border-[#FFE0C5]">
                {TABS.map(({ key, label }) => (
                    <button key={key} type="button" onClick={() => setTab(key)}
                        className={`-mb-px border-b-2 px-4 py-2.5 text-[12.5px] font-bold transition ${tab === key ? 'border-[#24B1B1] text-[#24B1B1]' : 'border-transparent text-[#112D4E]/45 hover:text-[#112D4E]/75'}`}>
                        {label}
                    </button>
                ))}
            </div>

            {/* ═══════════════════════════════════════════════════════════════
                TAB: VENTAS
            ═══════════════════════════════════════════════════════════════ */}
            {tab === 'ventas' && (
                <div className="space-y-5">

                    {/* KPI cards */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {[
                            { label: 'Ingresos',           value: fm(totalRevenue), Icon: DollarSign,  color: '#34d399' },
                            { label: 'Cantidad de ventas', value: salesCount,       Icon: ShoppingBag, color: '#60a5fa' },
                            { label: 'Unidades vendidas',  value: totalUnits,       Icon: Package,     color: '#a78bfa' },
                            { label: 'Ganancia',           value: fm(totalProfit),  Icon: TrendingUp,  color: '#fb923c' },
                        ].map(({ label, value, Icon, color }) => (
                            <div key={label} className="flex items-center gap-3 rounded-xl border border-[#FFE0C5] bg-white px-4 py-3.5 shadow-sm">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${color}22` }}>
                                    <Icon size={16} strokeWidth={2} style={{ color }} />
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-[10px] font-bold uppercase tracking-wide text-[#112D4E]/40">{label}</p>
                                    <p className="mt-0.5 text-[14px] font-black text-[#112D4E]">
                                        {isLoading ? <span className="inline-block h-4 w-14 animate-pulse rounded bg-[#FFF8F2]" /> : value}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Sales detail table */}
                    <div className="overflow-hidden rounded-2xl border border-[#FFE0C5] bg-white shadow-sm">
                        <SectionTitle title="Detalle de ventas" sub={salesMovements.length > 0 ? `${salesMovements.length} registros` : ''} />
                        {isLoading ? (
                            <div className="space-y-3 p-5">{[...Array(5)].map((_, i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-[#FFF8F2]" />)}</div>
                        ) : salesMovements.length === 0 ? <Empty /> : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-[#FFF8F2]">
                                                {['Fecha', 'Producto', 'Variante', 'Cliente', 'Cant.', 'Venta', 'Ganancia', 'Total', ''].map((h) => (
                                                    <th key={h} className="px-5 py-2.5 text-left text-[10px] font-black uppercase tracking-wide text-[#112D4E]/40">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="table-animated">
                                            {salesMovements.slice(0, 100).map((m) => {
                                                const price = Number(m.variant?.sale_price ?? 0);
                                                const purchase = Number(m.variant?.purchase_price ?? 0);
                                                const qty   = Number(m.quantity) || 0;
                                                const profit = (price - purchase) * qty;
                                                const varD  = m.variant?.variant_type ? `${m.variant.variant_type}: ${m.variant.variant_value ?? ''}` : '—';
                                                return (
                                                    <tr key={m.id} className="border-b border-[#F9FAFB] transition last:border-b-0 hover:bg-[#FAFBFC]">
                                                        <td className="px-5 py-3 tabular-nums text-[#112D4E]/55">{fmtDate(m.movement_date)}</td>
                                                        <td className="px-5 py-3 font-semibold text-[#112D4E]">{m.variant?.product?.name ?? '—'}</td>
                                                        <td className="px-5 py-3 text-[#112D4E]/45">{varD}</td>
                                                        <td className="px-5 py-3 text-[#112D4E]/70">{m.responsible ?? '—'}</td>
                                                        <td className="px-5 py-3 tabular-nums font-bold text-[#112D4E]">{qty}</td>
                                                        <td className="px-5 py-3 tabular-nums text-[#112D4E]/55">{fm(price)}</td>
                                                        <td className="px-5 py-3 tabular-nums font-black text-[#fb923c]">{fm(profit)}</td>
                                                        <td className="px-5 py-3 tabular-nums font-black text-[#24B1B1]">{fm(price * qty)}</td>
                                                        <td className="px-4 py-3">
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelectedSale(m)}
                                                                className="flex items-center gap-1.5 rounded-lg border border-[#FFE0C5] px-2.5 py-1.5 text-[11px] font-semibold text-[#112D4E]/55 transition hover:border-[#24B1B1]/40 hover:bg-[#f0fdfa] hover:text-[#24B1B1]"
                                                            >
                                                                <Eye size={12} strokeWidth={2.2} />
                                                                Ver
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                                {salesMovements.length > 100 && (
                                    <p className="border-t border-[#FFF8F2] py-3 text-center text-xs text-[#112D4E]/35">
                                        Mostrando 100 de {salesMovements.length} registros — exporta para ver todos
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* ── Sale detail modal ────────────────────────────────────────── */}
            {selectedSale && (
                <SaleDetailModal movement={selectedSale} onClose={() => setSelectedSale(null)} />
            )}

            {/* ═══════════════════════════════════════════════════════════════
                TAB: PRODUCTOS
            ═══════════════════════════════════════════════════════════════ */}
            {tab === 'productos' && (
                <div className="space-y-5">

                    {/* Tabla de productos */}
                    {!isLoading && productTable.length > 0 && (
                        <div className="overflow-hidden rounded-2xl border border-[#FFE0C5] bg-white shadow-sm">
                            <SectionTitle title="Detalle de productos vendidos" sub={`${productTable.length} producto${productTable.length !== 1 ? 's' : ''}`} />
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-[#FFF8F2]">
                                            {['#', 'Producto', 'Categoría', 'Unidades vendidas', 'Ingreso total', 'Stock actual', ''].map((h) => (
                                                <th key={h} className="px-5 py-2.5 text-left text-[10px] font-black uppercase tracking-wide text-[#112D4E]/40">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productTable.map((p, i) => (
                                            <tr key={p.name} className="border-b border-[#F9FAFB] transition last:border-b-0 hover:bg-[#FAFBFC]">
                                                <td className="px-5 py-3">
                                                    <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black ${i === 0 ? 'bg-amber-100 text-amber-600' : i === 1 ? 'bg-slate-100 text-slate-500' : i === 2 ? 'bg-orange-100 text-orange-500' : 'text-[#112D4E]/25'}`}>
                                                        {i + 1}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 font-semibold text-[#112D4E]">{p.name}</td>
                                                <td className="px-5 py-3">
                                                    <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#4361ee]">{p.category}</span>
                                                </td>
                                                <td className="px-5 py-3 tabular-nums font-bold text-[#112D4E]">
                                                    {p.units} {p.units === 1 ? 'unidad' : 'unidades'}
                                                </td>
                                                <td className="px-5 py-3 tabular-nums font-black text-[#24B1B1]">{fm(p.revenue)}</td>
                                                <td className="px-5 py-3 tabular-nums">
                                                    {p.stock !== null ? (
                                                        <span className={`font-bold ${p.stock === 0 ? 'text-red-500' : p.stock < 5 ? 'text-amber-500' : 'text-[#112D4E]'}`}>
                                                            {p.stock}
                                                        </span>
                                                    ) : <span className="text-[#112D4E]/30">—</span>}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedProduct(p)}
                                                        className="flex items-center gap-1 rounded-lg bg-[#FFF8F2] px-2.5 py-1 text-[10px] font-bold text-[#112D4E]/60 transition hover:bg-[#24B1B1]/10 hover:text-[#24B1B1]"
                                                    >
                                                        <Eye size={12} strokeWidth={2.2} />
                                                        Ver
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {selectedProduct && (
                        <ProductDetailModal
                            product={selectedProduct}
                            variantsList={productVariantsMap[selectedProduct.name] ?? []}
                            onClose={() => setSelectedProduct(null)}
                        />
                    )}
                </div>
            )}

            {/* ═══════════════════════════════════════════════════════════════
                TAB: INVENTARIO
            ═══════════════════════════════════════════════════════════════ */}
            {tab === 'inventario' && (
                <div className="space-y-5">

                    {/* Full inventory table */}
                    <div className="overflow-hidden rounded-2xl border border-[#FFE0C5] bg-white shadow-sm">
                        <SectionTitle title="Tabla de inventario" sub={stockData.length > 0 ? `${stockData.length} variantes` : ''} />
                        {isLoading ? (
                            <div className="space-y-3 p-5">{[...Array(5)].map((_, i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-[#FFF8F2]" />)}</div>
                        ) : stockData.length === 0 ? <Empty text="Sin datos de inventario" /> : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-[#FFF8F2]">
                                            {['Producto', 'Variante', 'Categoría', 'Marca', 'Material', 'Stock actual', 'Stock mínimo', 'Estado', 'Sección'].map((h) => (
                                                <th key={h} className="px-5 py-2.5 text-left text-[10px] font-black uppercase tracking-wide text-[#112D4E]/40">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stockData.map((item) => {
                                            const varLabel = item.variant_type && item.variant_value
                                                ? `${item.variant_type}: ${item.variant_value}`
                                                : item.color || '—';
                                            const cat   = productCategoryMap[item.product] ?? '—';
                                            const isOut = item.status === STOCK_STATUS.OUT_OF_STOCK;
                                            const isLow = item.status === STOCK_STATUS.LOW_STOCK;
                                            return (
                                                <tr key={item.id} className="border-b border-[#F9FAFB] transition last:border-b-0 hover:bg-[#FAFBFC]">
                                                    <td className="px-5 py-3 font-semibold text-[#112D4E]">{item.product}</td>
                                                    <td className="px-5 py-3 text-[#112D4E]/45">{varLabel}</td>
                                                    <td className="px-5 py-3">
                                                        {cat !== '—'
                                                            ? <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#4361ee]">{cat}</span>
                                                            : <span className="text-[#112D4E]/30">—</span>}
                                                    </td>
                                                    <td className="px-5 py-3 text-[11px] font-semibold text-[#112D4E]">{item.brand ?? '—'}</td>
                                                    <td className="px-5 py-3 text-[11px] text-[#112D4E]/55">{item.material ?? '—'}</td>
                                                    <td className="px-5 py-3 tabular-nums font-black" style={{ color: isOut ? '#f87171' : isLow ? '#fbbf24' : '#112D4E' }}>
                                                        {item.stock_actual}
                                                    </td>
                                                    <td className="px-5 py-3 tabular-nums text-[#112D4E]/55">{item.stock_minimo}</td>
                                                    <td className="px-5 py-3">
                                                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${isOut ? 'bg-red-100 text-red-600' : isLow ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'}`}>
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3 text-[#112D4E]/45">{item.section ?? '—'}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                </div>
            )}
        </div>
    );
}

// ── Product detail modal ──────────────────────────────────────────────────────

function ProductDetailModal({ product: p, variantsList = [], onClose }) {
    const v0 = variantsList[0] ?? {};
    const brand    = variantsList.map((v) => v.brand).find(Boolean)    ?? null;
    const material = variantsList.map((v) => v.material).find(Boolean) ?? null;
    const imageUrl = variantsList.map((v) => v.imageUrl).find(Boolean) ?? null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(9,26,48,0.55)', backdropFilter: 'blur(4px)' }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#FFE0C5] bg-white shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between bg-gradient-to-r from-[#004d4d] to-[#007979] px-5 py-4">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#24B1B1]">Detalle del producto</p>
                        <p className="mt-0.5 text-[15px] font-black text-white">{p.name}</p>
                    </div>
                    <button type="button" onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition hover:bg-white/10 hover:text-white">
                        <X size={16} strokeWidth={2.2} />
                    </button>
                </div>

                <div className="divide-y divide-[#FFF8F2]">

                    {/* Resumen */}
                    <div className="flex gap-4 p-5">
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#FFE0C5] bg-[#FFF8F2]">
                            {imageUrl ? (
                                <img src={imageUrl} alt={p.name} className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                    <ImageOff size={26} strokeWidth={1.5} className="text-[#112D4E]/20" />
                                </div>
                            )}
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                            <span className="inline-block w-fit rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#4361ee]">{p.category}</span>
                            <div className="flex gap-8">
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#112D4E]/35">Unidades vendidas</p>
                                    <p className="mt-0.5 text-[1.5rem] font-black tabular-nums text-[#24B1B1]">{p.units}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#112D4E]/35">Ingreso total</p>
                                    <p className="mt-0.5 text-[1.5rem] font-black tabular-nums text-[#007979]">{fm(p.revenue)}</p>
                                </div>
                                {p.stock !== null && (
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wide text-[#112D4E]/35">Stock actual</p>
                                        <p className={`mt-0.5 text-[1.5rem] font-black tabular-nums ${p.stock === 0 ? 'text-red-500' : p.stock < 5 ? 'text-amber-500' : 'text-[#112D4E]'}`}>{p.stock}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Atributos del producto */}
                    {(brand || material) && (
                        <div className="px-5 py-4">
                            <p className="mb-2.5 text-[9px] font-black uppercase tracking-[0.12em] text-[#24B1B1]">Atributos</p>
                            <div className="grid grid-cols-2 gap-2">
                                {brand    && <DetailCell label="Marca"    value={brand} />}
                                {material && <DetailCell label="Material" value={material} />}
                            </div>
                        </div>
                    )}

                    {/* Variantes vendidas */}
                    {variantsList.length > 0 && (
                        <div className="px-5 py-4">
                            <p className="mb-2.5 text-[9px] font-black uppercase tracking-[0.12em] text-[#24B1B1]">
                                Variantes vendidas
                                <span className="ml-1 font-normal normal-case text-[#112D4E]/30">
                                    {variantsList.length} variante{variantsList.length !== 1 ? 's' : ''}
                                </span>
                            </p>
                            <div className="space-y-2">
                                {variantsList.map((v) => {
                                    const tags = [
                                        v.color    && `Color: ${v.color}`,
                                        v.material && `Material: ${v.material}`,
                                        v.brand    && `Marca: ${v.brand}`,
                                    ].filter(Boolean);
                                    return (
                                        <div key={v.key} className="flex items-center gap-3 rounded-xl border border-[#FFE0C5] bg-[#FFF8F2] px-3 py-2.5">
                                            {/* Imagen */}
                                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[#FFE0C5] bg-white">
                                                {v.imageUrl ? (
                                                    <img src={v.imageUrl} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center">
                                                        <ImageOff size={13} strokeWidth={1.5} className="text-[#112D4E]/20" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Info */}
                                            <div className="min-w-0 flex-1">
                                                <p className="text-[12px] font-black text-[#112D4E]">
                                                    {v.variantType ? `${v.variantType}: ${v.variantValue ?? ''}` : p.name}
                                                </p>
                                                {tags.length > 0 && (
                                                    <p className="mt-0.5 text-[10px] text-[#112D4E]/45">
                                                        {tags.join(' · ')}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Unidades vendidas */}
                                            <div className="shrink-0 text-center">
                                                <p className="text-[18px] font-black leading-none tabular-nums text-[#24B1B1]">
                                                    {v.unitsSold}
                                                </p>
                                                <p className="text-[9px] text-[#112D4E]/35">
                                                    {v.unitsSold === 1 ? 'unidad' : 'unidades'}
                                                </p>
                                            </div>

                                            {/* Precio · Total */}
                                            <div className="shrink-0 text-right">
                                                <p className="text-[11px] font-black tabular-nums text-[#007979]">{fm(v.revenue)}</p>
                                                <p className="text-[9px] text-[#112D4E]/35">{fm(v.salePrice)} c/u</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ── Sale detail modal ─────────────────────────────────────────────────────────

function DetailCell({ label, value }) {
    return (
        <div className="rounded-lg bg-[#FFF8F2] px-3 py-2">
            <p className="text-[9px] font-black uppercase tracking-wide text-[#112D4E]/30">{label}</p>
            <p className="mt-0.5 text-[12px] font-semibold text-[#112D4E] break-words">{value}</p>
        </div>
    );
}

function SaleDetailModal({ movement: m, onClose }) {
    const price    = Number(m.variant?.sale_price ?? 0);
    const qty      = Number(m.quantity) || 0;
    const varD     = m.variant?.variant_type ? `${m.variant.variant_type}: ${m.variant.variant_value ?? ''}` : null;
    const brand    = m.variant?.brand    || m.variant?.product?.brand    || null;
    const material = m.variant?.material || m.variant?.product?.material || null;
    const color    = m.variant?.color    || null;
    const imageUrl = m.variant?.image_url || m.variant?.product?.image_url || null;

    // Parse CI and phone from observations (stored as "CI: xxx | Tel: yyy\nObservation text")
    const obsLines    = (m.observations ?? '').split('\n');
    const clientLine  = obsLines.find((l) => l.startsWith('CI:') || l.startsWith('Tel:')) ?? '';
    const obsText     = obsLines.filter((l) => !l.startsWith('CI:') && !l.startsWith('Tel:')).join('\n').trim() || null;
    const ciMatch     = clientLine.match(/CI:\s*([^|]+)/);
    const telMatch    = clientLine.match(/Tel:\s*([^|]+)/);
    const clientCI    = ciMatch  ? ciMatch[1].trim()  : null;
    const clientPhone = telMatch ? telMatch[1].trim() : null;

    const required = [
        { label: 'CI',       value: clientCI    || '—' },
        { label: 'Teléfono', value: clientPhone || '—' },
    ];
    const optional = [
        { label: 'Marca',      value: brand },
        { label: 'Material',   value: material },
        { label: 'Color',      value: color },
        { label: 'Variante',   value: varD },
        { label: 'Nº Factura', value: m.invoice_number },
        { label: 'Pago',       value: m.payment_method },
        { label: 'Observación', value: obsText },
    ].filter((d) => d.value);
    const details = [...required, ...optional];

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(9,26,48,0.55)', backdropFilter: 'blur(4px)' }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#FFE0C5] bg-white shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#FFF8F2] bg-gradient-to-r from-[#004d4d] to-[#007979] px-5 py-4">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#24B1B1]">Detalle de venta</p>
                        <p className="mt-0.5 text-[15px] font-black text-white">{m.variant?.product?.name ?? '—'}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition hover:bg-white/10 hover:text-white"
                    >
                        <X size={16} strokeWidth={2.2} />
                    </button>
                </div>

                <div className="divide-y divide-[#FFF8F2]">

                    {/* ── Producto: imagen + precio ── */}
                    <div className="flex gap-4 p-5">
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#FFE0C5] bg-[#FFF8F2]">
                            {imageUrl ? (
                                <img src={imageUrl} alt={m.variant?.product?.name} className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                    <ImageOff size={26} strokeWidth={1.5} className="text-[#112D4E]/20" />
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col justify-between">
                            <p className="text-[11px] text-[#112D4E]/40">{fmtDate(m.movement_date)}</p>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wide text-[#112D4E]/35">Total</p>
                                <p className="text-[1.6rem] font-black leading-none tabular-nums text-[#24B1B1]">
                                    {fm(price * qty)}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#112D4E]/45">
                                    {qty} {qty === 1 ? 'unidad' : 'unidades'} × {fm(price)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* ── Cliente ── */}
                    <div className="px-5 py-4">
                        <p className="mb-2.5 text-[9px] font-black uppercase tracking-[0.12em] text-[#24B1B1]">Cliente</p>
                        <div className="grid grid-cols-3 gap-2">
                            <DetailCell label="Nombre" value={m.responsible || '—'} />
                            <DetailCell label="CI" value={clientCI || '—'} />
                            <DetailCell label="Teléfono" value={clientPhone || '—'} />
                        </div>
                    </div>

                    {/* ── Producto ── */}
                    {(brand || material || color || varD || optional.length > 0) && (
                        <div className="px-5 py-4">
                            <p className="mb-2.5 text-[9px] font-black uppercase tracking-[0.12em] text-[#24B1B1]">Producto</p>
                            <div className="grid grid-cols-2 gap-2">
                                {brand    && <DetailCell label="Marca"     value={brand} />}
                                {material && <DetailCell label="Material"  value={material} />}
                                {color    && <DetailCell label="Color"     value={color} />}
                                {varD     && <DetailCell label="Variante"  value={varD} />}
                                {optional.filter(d => !['Marca','Material','Color','Variante'].includes(d.label)).map(({ label, value }) => (
                                    <DetailCell key={label} label={label} value={value} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ── Stock alert table ─────────────────────────────────────────────────────────

function StockAlertTable({ items, isOut = false }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-[#FFF8F2]">
                        {['Producto', 'Variante', 'Stock actual', 'Stock mínimo'].map((h) => (
                            <th key={h} className="px-5 py-2.5 text-left text-[10px] font-black uppercase tracking-wide text-[#112D4E]/40">{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {items.map((item) => {
                        const varLabel = [
                            item.variant_type && item.variant_value ? `${item.variant_type}: ${item.variant_value}` : null,
                            item.color || null,
                        ].filter(Boolean).join(' · ') || '—';
                        return (
                            <tr key={item.id} className="border-b border-[#F9FAFB] transition last:border-b-0 hover:bg-[#FAFBFC]">
                                <td className="px-5 py-2.5 font-semibold text-[#112D4E]">{item.product}</td>
                                <td className="px-5 py-2.5 text-[#112D4E]/45">{varLabel}</td>
                                <td className="px-5 py-2.5 tabular-nums font-black" style={{ color: isOut ? '#f87171' : '#fbbf24' }}>{item.stock_actual}</td>
                                <td className="px-5 py-2.5 tabular-nums text-[#112D4E]/55">{item.stock_minimo}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
