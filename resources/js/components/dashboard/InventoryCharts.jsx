import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import ReactECharts from 'echarts-for-react';
import { BarChart2, Check, ChevronDown } from 'lucide-react';
import { STOCK_STATUS } from '../../utils/stockStatus';

const CAT_COLORS = [
    '#24B1B1', '#007979', '#4ade80', '#fbbf24', '#f87171',
    '#a78bfa', '#fb923c', '#60a5fa', '#34d399', '#e879f9',
];

const STOCK_NORMAL_CLR = '#24B1B1';
const STOCK_MEDIUM_CLR = '#fbbf24';
const STOCK_LOW_CLR    = '#f87171';

const getStockColor = (stock) => {
    const s = Number(stock) || 0;
    if (s > 10) return STOCK_NORMAL_CLR;
    if (s >= 5)  return STOCK_MEDIUM_CLR;
    return STOCK_LOW_CLR;
};

const getStockLevelLabel = (stock) => {
    const s = Number(stock) || 0;
    if (s > 10) return 'Stock normal';
    if (s >= 5)  return 'Stock medio';
    return 'Stock bajo - Requiere reposición';
};

const buildBarLabel = (item) => {
    const parts = [item.product];
    if (item.variant_type && item.variant_type !== 'Unico' && item.variant_value) {
        parts.push(item.variant_value);
    }
    if (item.color) parts.push(item.color);
    return parts.join(' · ');
};

// Filtros vacíos = [] significa "Todos"
const INITIAL_FILTERS = {
    category: [],
    product:  [],
    brand:    [],
    material: [],
    color:    [],
    section:  [],
    talla:    [],
    numero:   [],
    location: [],
};

function applyFilters(items, filters) {
    let r = items;
    if (filters.category.length) r = r.filter(x => filters.category.includes(x.category));
    if (filters.product.length)  r = r.filter(x => filters.product.includes(x.product));
    if (filters.brand.length)    r = r.filter(x => filters.brand.includes(x.brand));
    if (filters.material.length) r = r.filter(x => filters.material.includes(x.material));
    if (filters.color.length)    r = r.filter(x => filters.color.includes(x.color));
    if (filters.section.length)  r = r.filter(x => filters.section.includes(x.section));
    if (filters.talla.length)    r = r.filter(x => x.variant_type === 'Talla' && filters.talla.includes(x.variant_value));
    if (filters.numero.length)   r = r.filter(x => (x.variant_type === 'Número' || x.variant_type === 'Numero') && filters.numero.includes(x.variant_value));
    if (filters.location.length) r = r.filter(x => filters.location.includes(x.location));
    return r;
}

function CardWrap({ title, icon: Icon, sub, children }) {
    return (
        <div className="card-hover overflow-hidden rounded-2xl border border-card-soft bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-card-light px-4 py-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-muted">
                    <Icon size={14} strokeWidth={2.2} className="text-[#24B1B1]" />
                </div>
                <div>
                    <h2 className="text-sm font-bold text-text-strong">{title}</h2>
                    {sub && <p className="text-[10.5px] text-text-strong/40">{sub}</p>}
                </div>
            </div>
            <div className="p-3">{children}</div>
        </div>
    );
}

function Skel() {
    return <div className="skeleton-shimmer h-36 rounded-xl" />;
}

// Dropdown multi-selección con checkboxes
function MultiFilterSelect({ label, value = [], onChange, options = [], availableOptions }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const toggle = (opt) => {
        onChange(value.includes(opt) ? value.filter(v => v !== opt) : [...value, opt]);
    };

    const displayText = value.length === 0
        ? 'Todos'
        : value.length === 1
            ? value[0]
            : `${value.length} seleccionados`;

    const isActive = value.length > 0;

    return (
        <div ref={ref} className="relative flex flex-col gap-0.5">
            <label className="text-[9px] font-bold uppercase tracking-wide text-text-strong/40">
                {label}
            </label>
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className={`flex w-full items-center justify-between rounded-lg border px-2 py-1.5 text-left text-[10px] font-medium outline-none transition ${
                    isActive
                        ? 'border-[#24B1B1] bg-brand-muted text-[#0e7a7a]'
                        : 'border-card-soft bg-bg-softer text-[#27374D]'
                }`}
            >
                <span className="truncate">{displayText}</span>
                <ChevronDown
                    size={10}
                    className={`ml-1 shrink-0 text-[#94a3b8] transition-transform ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {open && (
                <div className="absolute top-full left-0 z-50 mt-1 w-full min-w-[150px] overflow-hidden rounded-lg border border-card-soft bg-white shadow-xl">
                    <div className="max-h-48 overflow-y-auto py-1">
                        {/* Opción "Todos" limpia la selección */}
                        <button
                            type="button"
                            onClick={() => { onChange([]); setOpen(false); }}
                            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[10px] hover:bg-bg-softer"
                        >
                            <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border ${value.length === 0 ? 'border-[#24B1B1] bg-[#24B1B1]' : 'border-[#CBD5E0]'}`}>
                                {value.length === 0 && <Check size={9} strokeWidth={3} className="text-white" />}
                            </span>
                            <span className={value.length === 0 ? 'font-bold text-[#24B1B1]' : 'text-[#27374D]'}>
                                Todos
                            </span>
                        </button>

                        {options.map(opt => {
                            const isSelected  = value.includes(opt);
                            const isAvailable = !availableOptions || availableOptions.has(opt);
                            return (
                                <button
                                    key={opt}
                                    type="button"
                                    onClick={() => toggle(opt)}
                                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[10px] hover:bg-bg-softer"
                                >
                                    <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border ${isSelected ? 'border-[#24B1B1] bg-[#24B1B1]' : 'border-[#CBD5E0]'}`}>
                                        {isSelected && <Check size={9} strokeWidth={3} className="text-white" />}
                                    </span>
                                    <span className={`truncate ${
                                        isSelected   ? 'font-semibold text-[#24B1B1]'
                                        : !isAvailable ? 'text-[#f87171]'
                                        : 'text-[#27374D]'
                                    }`}>
                                        {opt}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

function InventoryBarChart({ stockData }) {
    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const [showOnlyLowStock, setShowOnlyLowStock] = useState(false);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        axios.get('/api/categories')
            .then(({ data }) => setCategories(Array.isArray(data) ? data : (data.data ?? [])))
            .catch(() => {});
    }, []);

    const setFilter = (key, val) => setFilters(prev => ({ ...prev, [key]: val }));

    const hasActiveFilters = Object.values(filters).some(arr => arr.length > 0) || showOnlyLowStock;

    // Config de categoría: solo aplica cuando se selecciona exactamente una
    const selectedCategoryConfig = useMemo(() => {
        if (filters.category.length !== 1 || !categories.length) return null;
        return categories.find(c => c.nombre === filters.category[0]) ?? null;
    }, [categories, filters.category]);

    // Al cambiar categorías, descartar productos seleccionados que ya no pertenezcan
    useEffect(() => {
        if (!filters.category.length) return;
        const valid = new Set(
            stockData.filter(x => filters.category.includes(x.category)).map(x => x.product)
        );
        setFilters(prev => ({
            ...prev,
            product: prev.product.filter(p => valid.has(p)),
        }));
    }, [filters.category, stockData]);

    // Al cambiar config de categoría, resetear campos que esa categoría no usa
    useEffect(() => {
        if (!selectedCategoryConfig) return;
        const c = selectedCategoryConfig;
        const campoLower = (c.campo_principal_variante ?? '').toLowerCase();
        const hasTalla  = campoLower.includes('talla') || campoLower.includes('medida');
        const hasNumero = campoLower.includes('numero') || campoLower.includes('número');

        setFilters(prev => ({
            ...prev,
            brand:    c.usa_marca    ? prev.brand    : [],
            material: c.usa_material ? prev.material : [],
            color:    c.usa_color    ? prev.color    : [],
            section:  c.usa_seccion  ? prev.section  : [],
            talla:    hasTalla       ? prev.talla    : [],
            numero:   hasNumero      ? prev.numero   : [],
        }));
    }, [selectedCategoryConfig]);

    // Visibilidad de filtros según config de categoría
    const campoLower = (selectedCategoryConfig?.campo_principal_variante ?? '').toLowerCase();
    const showMarca    = !selectedCategoryConfig || !!selectedCategoryConfig.usa_marca;
    const showMaterial = !selectedCategoryConfig || !!selectedCategoryConfig.usa_material;
    const showColor    = !selectedCategoryConfig || !!selectedCategoryConfig.usa_color;
    const showSeccion  = !selectedCategoryConfig || !!selectedCategoryConfig.usa_seccion;
    const showTalla    = !selectedCategoryConfig || campoLower.includes('talla') || campoLower.includes('medida');
    const showNumero   = !selectedCategoryConfig || campoLower.includes('numero') || campoLower.includes('número');

    const opts = useMemo(() => {
        const uniq = (arr) =>
            [...new Set(arr.filter(x => x != null && x !== ''))].sort((a, b) =>
                String(a).localeCompare(String(b), undefined, { numeric: true })
            );

        // Productos: cascada desde categorías seleccionadas
        const productsSource = filters.category.length
            ? stockData.filter(x => filters.category.includes(x.category))
            : stockData;

        return {
            categories: uniq(stockData.map(x => x.category)),
            products:   uniq(productsSource.map(x => x.product)),
            brands:     uniq(stockData.map(x => x.brand)),
            materials:  uniq(stockData.map(x => x.material)),
            colors:     uniq(stockData.map(x => x.color)),
            sections:   uniq(stockData.map(x => x.section)),
            tallas:     uniq(stockData.filter(x => x.variant_type === 'Talla').map(x => x.variant_value)),
            numeros:    uniq(stockData.filter(x => x.variant_type === 'Número' || x.variant_type === 'Numero').map(x => x.variant_value)),
            locations:  uniq(stockData.map(x => x.location)),
        };
    }, [stockData, filters.category]);

    // Para cada filtro: qué opciones tienen al menos 1 resultado con los filtros actuales (sin contar ese filtro)
    const optionAvailability = useMemo(() => {
        const availableFor = (key, fieldFn) => {
            const base = applyFilters(stockData, { ...filters, [key]: [] });
            return new Set(base.map(fieldFn).filter(Boolean));
        };
        return {
            categories: availableFor('category', x => x.category),
            products:   availableFor('product',  x => x.product),
            brands:     availableFor('brand',     x => x.brand),
            materials:  availableFor('material',  x => x.material),
            colors:     availableFor('color',     x => x.color),
            sections:   availableFor('section',   x => x.section),
            tallas:     availableFor('talla',     x => x.variant_type === 'Talla' ? x.variant_value : null),
            numeros:    availableFor('numero',    x => (x.variant_type === 'Número' || x.variant_type === 'Numero') ? x.variant_value : null),
            locations:  availableFor('location',  x => x.location),
        };
    }, [stockData, filters]);

    const filtered = useMemo(() => {
        let items = applyFilters(stockData, filters);
        if (showOnlyLowStock) {
            items = items.filter(x => {
                const s = Number(x.stock_actual) || 0;
                return s < 5 || x.status === STOCK_STATUS.LOW_STOCK || x.status === STOCK_STATUS.OUT_OF_STOCK;
            });
        }
        return items;
    }, [stockData, filters, showOnlyLowStock]);

    const barOption = useMemo(() => {
        if (!filtered.length) return {};
        const showZoom = filtered.length > 15;

        return {
            animation: true,
            animationDuration: 500,
            animationEasing: 'cubicOut',
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' },
                confine: true,
                backgroundColor: '#003d3d',
                borderColor: 'transparent',
                borderRadius: 10,
                padding: [10, 14],
                textStyle: { color: '#fff', fontSize: 11 },
                formatter: (params) => {
                    const item = filtered[params[0].dataIndex];
                    const stockVal = Number(item.stock_actual) || 0;
                    const clr = getStockColor(stockVal);
                    const hasVariant = item.variant_type && item.variant_type !== 'Unico' && item.variant_value;

                    return [
                        `<span style="font-weight:900;font-size:12px;color:#24B1B1">${item.product}</span>`,
                        `<div style="border-top:1px solid rgba(255,255,255,0.1);margin:4px 0 3px"></div>`,
                        item.category && `<span style="color:#94a3b8">Categoría:</span> <b>${item.category}</b>`,
                        item.brand    && `<span style="color:#94a3b8">Marca:</span> <b>${item.brand}</b>`,
                        item.material && `<span style="color:#94a3b8">Material:</span> <b>${item.material}</b>`,
                        item.color    && `<span style="color:#94a3b8">Color:</span> <b>${item.color}</b>`,
                        item.section  && `<span style="color:#94a3b8">Sección:</span> <b>${item.section}</b>`,
                        hasVariant    && `<span style="color:#94a3b8">${item.variant_type}:</span> <b>${item.variant_value}</b>`,
                        item.location && `<span style="color:#94a3b8">Ubicación:</span> <b>${item.location}</b>`,
                        `<div style="border-top:1px solid rgba(255,255,255,0.1);margin:4px 0 3px"></div>`,
                        `<span style="color:#94a3b8">Stock:</span> <b style="color:${clr};font-size:13px"> ${stockVal} u.</b>`,
                        `<b style="color:${clr}">${getStockLevelLabel(stockVal)}</b>`,
                    ].filter(Boolean).join('<br/>');
                },
            },
            grid: {
                left: 8,
                right: 8,
                top: 20,
                bottom: showZoom ? 65 : 50,
                containLabel: true,
            },
            xAxis: {
                type: 'category',
                data: filtered.map(buildBarLabel),
                axisLabel: {
                    fontSize: 9,
                    color: '#64748b',
                    rotate: 40,
                    interval: 0,
                    formatter: (v) => v.length > 15 ? v.slice(0, 15) + '…' : v,
                },
                axisLine: { lineStyle: { color: '#E2E8F0' } },
                axisTick: { show: false },
            },
            yAxis: {
                type: 'value',
                minInterval: 1,
                axisLabel: { fontSize: 9, color: '#CBD5E0' },
                splitLine: { lineStyle: { color: '#F4F7FA', type: 'dashed' } },
                axisLine: { show: false },
            },
            dataZoom: showZoom ? [{
                type: 'slider',
                xAxisIndex: 0,
                bottom: 8,
                height: 16,
                startValue: 0,
                endValue: Math.min(14, filtered.length - 1),
                borderColor: '#E2E8F0',
                backgroundColor: '#F8FAFC',
                fillerColor: 'rgba(36,177,177,0.12)',
                handleStyle: { color: '#24B1B1', borderColor: '#24B1B1' },
                textStyle: { fontSize: 9, color: '#94a3b8' },
            }] : [],
            series: [{
                type: 'bar',
                data: filtered.map(item => ({
                    value: Number(item.stock_actual) || 0,
                    itemStyle: {
                        color: getStockColor(Number(item.stock_actual) || 0),
                        borderRadius: [4, 4, 0, 0],
                    },
                })),
                barMaxWidth: 36,
                barCategoryGap: '30%',
                emphasis: { itemStyle: { opacity: 0.75 } },
                label: {
                    show: true,
                    position: 'top',
                    fontSize: 9,
                    fontWeight: 'bold',
                    color: '#475569',
                    formatter: (p) => `${p.value}`,
                },
            }],
        };
    }, [filtered]);

    const emptyMsg = showOnlyLowStock
        ? 'No hay productos con stock bajo'
        : 'No hay datos para los filtros seleccionados';

    return (
        <div className="space-y-2">
            {/* Filtros — fila compacta, se adaptan al espacio disponible */}
            <div className="flex flex-wrap gap-1.5">
                {[
                    { label: 'Categoría', key: 'category', opts: opts.categories, avail: optionAvailability.categories, show: true },
                    { label: 'Producto',  key: 'product',  opts: opts.products,   avail: optionAvailability.products,   show: true },
                    { label: 'Ubicación', key: 'location', opts: opts.locations,  avail: optionAvailability.locations,  show: true },
                    { label: 'Marca',     key: 'brand',    opts: opts.brands,     avail: optionAvailability.brands,     show: showMarca },
                    { label: 'Material',  key: 'material', opts: opts.materials,  avail: optionAvailability.materials,  show: showMaterial },
                    { label: 'Color',     key: 'color',    opts: opts.colors,     avail: optionAvailability.colors,     show: showColor },
                    { label: 'Sección',   key: 'section',  opts: opts.sections,   avail: optionAvailability.sections,   show: showSeccion },
                    { label: 'Talla',     key: 'talla',    opts: opts.tallas,     avail: optionAvailability.tallas,     show: showTalla },
                    { label: 'Número',    key: 'numero',   opts: opts.numeros,    avail: optionAvailability.numeros,    show: showNumero },
                ]
                    .filter((f) => f.show)
                    .map((f) => (
                        <div key={f.key} className="w-[112px] shrink-0">
                            <MultiFilterSelect
                                label={f.label}
                                value={filters[f.key]}
                                onChange={(v) => setFilter(f.key, v)}
                                options={f.opts}
                                availableOptions={f.avail}
                            />
                        </div>
                    ))}
            </div>

            {/* Controles */}
            <div className="flex items-center justify-between">
                <label
                    className="flex cursor-pointer select-none items-center gap-2"
                    onClick={() => setShowOnlyLowStock(prev => !prev)}
                >
                    <span
                        className="relative inline-block h-4 w-7 rounded-full transition-colors duration-200"
                        style={{ backgroundColor: showOnlyLowStock ? '#f87171' : '#CBD5E0' }}
                    >
                        <span
                            className="absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform duration-200"
                            style={{ transform: showOnlyLowStock ? 'translateX(14px)' : 'translateX(2px)' }}
                        />
                    </span>
                    <span className="text-[10px] font-semibold text-[#475569]">
                        Mostrar solo stock bajo
                    </span>
                </label>

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={() => { setFilters(INITIAL_FILTERS); setShowOnlyLowStock(false); }}
                        className="text-[10px] font-semibold text-[#24B1B1] hover:underline"
                    >
                        Limpiar filtros
                    </button>
                )}
            </div>

            {/* Gráfica o estado vacío */}
            {filtered.length === 0 ? (
                <div className="flex h-32 items-center justify-center rounded-xl bg-bg-softer">
                    <p className="text-xs text-[#112D4E]/35">{emptyMsg}</p>
                </div>
            ) : (
                <>
                    <ReactECharts
                        option={barOption}
                        style={{ height: '220px' }}
                        opts={{ renderer: 'svg' }}
                        notMerge
                    />
                    {/* Leyenda */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-card-light pt-2">
                        {[
                            { color: STOCK_NORMAL_CLR, label: 'Stock normal (> 10 u.)' },
                            { color: STOCK_MEDIUM_CLR, label: 'Stock medio (5–10 u.)' },
                            { color: STOCK_LOW_CLR,    label: 'Stock bajo (< 5 u.)' },
                        ].map(({ color, label }) => (
                            <div key={label} className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
                                <span className="text-[10px] text-[#475569]">{label}</span>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export default function InventoryCharts({ stockByCategory = [], stockData = [], isLoading }) {
    const totalStock = stockData.reduce((s, x) => s + (Number(x.stock_actual) || 0), 0);

    const barOption = useMemo(() => {
        if (!stockByCategory.length) return {};
        const grandTotal = stockByCategory.reduce((s, c) => s + c.total, 0);
        return {
            animation: true,
            animationDuration: 600,
            animationEasing: 'cubicOut',
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'none' },
                backgroundColor: '#003d3d',
                borderColor: 'transparent',
                borderRadius: 10,
                padding: [10, 14],
                textStyle: { color: '#fff', fontSize: 11 },
                formatter: (params) => {
                    const p = params[0];
                    const pct = grandTotal > 0 ? ((p.value / grandTotal) * 100).toFixed(1) : 0;
                    return `<span style="font-weight:900;font-size:12px">${p.name}</span><br/>
                            <span style="color:#24B1B1">●</span> Stock: <b>${p.value} u.</b>
                            <span style="color:#94a3b8;font-size:10px"> (${pct}%)</span>`;
                },
            },
            grid: { left: 6, right: 40, top: 6, bottom: 4, containLabel: true },
            xAxis: {
                type: 'value',
                axisLabel: { fontSize: 9, color: '#CBD5E0' },
                splitLine: { lineStyle: { color: '#F4F7FA' } },
                axisLine: { show: false },
            },
            yAxis: {
                type: 'category',
                data: stockByCategory.map((c) => c.name),
                axisLabel: {
                    fontSize: 11,
                    color: '#475569',
                    fontWeight: '600',
                    formatter: (v) => v.length > 16 ? v.slice(0, 16) + '…' : v,
                },
                axisLine: { show: false },
                axisTick: { show: false },
            },
            series: [{
                type: 'bar',
                data: stockByCategory.map((c, i) => ({
                    value: c.total,
                    itemStyle: {
                        color: CAT_COLORS[i % CAT_COLORS.length],
                        borderRadius: [0, 6, 6, 0],
                    },
                })),
                barMaxWidth: 26,
                showBackground: true,
                backgroundStyle: { color: '#FFE8D6', borderRadius: [0, 6, 6, 0] },
                emphasis: { itemStyle: { opacity: 0.78 } },
                label: {
                    show: true,
                    position: 'right',
                    fontSize: 10,
                    fontWeight: 'bold',
                    color: '#475569',
                    formatter: (p) => `${p.value} u.`,
                },
            }],
        };
    }, [stockByCategory]);

    const barH = Math.min(Math.max(120, stockByCategory.length * 36 + 16), 220);

    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <CardWrap title="Stock por categoría" icon={BarChart2} sub={`${totalStock} unidades en total`}>
                {isLoading ? <Skel /> : stockByCategory.length === 0 ? (
                    <p className="py-10 text-center text-sm text-text-strong/30">Sin datos de inventario</p>
                ) : (
                    <ReactECharts
                        option={barOption}
                        style={{ height: `${barH}px` }}
                        opts={{ renderer: 'svg' }}
                        notMerge
                    />
                )}
            </CardWrap>

            <CardWrap title="Estado del inventario" icon={BarChart2} sub="Stock por productos y variantes">
                {isLoading ? <Skel /> : stockData.length === 0 ? (
                    <p className="py-10 text-center text-sm text-text-strong/30">Sin datos de inventario</p>
                ) : (
                    <InventoryBarChart stockData={stockData} />
                )}
            </CardWrap>
        </div>
    );
}
