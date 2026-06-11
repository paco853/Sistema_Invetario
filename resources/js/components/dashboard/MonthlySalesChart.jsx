import React, { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { ShoppingBag, TrendingUp } from 'lucide-react';

const PERIODS = [
    { key: '3m',  label: '3M' },
    { key: '6m',  label: '6M' },
    { key: '12m', label: '12M' },
    { key: 'all', label: 'Todo' },
];

const fm = (v) =>
    `Bs ${Number(v).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Skeleton() {
    const heights = [35, 55, 42, 70, 50, 80, 45, 65, 38, 72, 58, 90];
    return (
        <div className="flex h-[160px] items-end gap-1.5 px-2">
            {heights.map((h, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="w-full rounded-t-[4px] skeleton-shimmer" style={{ height: `${h}%` }} />
                    <div className="h-2 w-5 rounded skeleton-shimmer" />
                </div>
            ))}
        </div>
    );
}

export default function MonthlySalesChart({ data = [], isLoading, onMonthClick }) {
    const [period, setPeriod] = useState('6m');

    const sliced = useMemo(() => {
        if (!data.length) return [];
        const n = period === '3m' ? 3 : period === '6m' ? 6 : period === '12m' ? 12 : data.length;
        return data.slice(-n);
    }, [data, period]);

    const thisMonthRevenue = sliced[sliced.length - 1]?.revenue ?? 0;
    const thisMonthUnits   = sliced[sliced.length - 1]?.units   ?? 0;
    const lastMonthRevenue = sliced[sliced.length - 2]?.revenue ?? 0;
    const hasAnyRevenue    = sliced.some((d) => d.revenue > 0);

    const trend = lastMonthRevenue > 0
        ? Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100)
        : null;

    const option = useMemo(() => {
        const labels  = sliced.map((d) => d.label);
        const lastIdx = sliced.length - 1;

        return {
            animation: true,
            animationDuration: 600,
            animationEasing: 'cubicOut',
            tooltip: {
                trigger: 'axis',
                backgroundColor: '#007979',
                borderColor: 'transparent',
                borderRadius: 10,
                padding: [10, 14],
                textStyle: { color: '#fff', fontSize: 11 },
                formatter: (params) => {
                    const d     = sliced[params[0]?.dataIndex] ?? {};
                    const month = params[0].axisValue;
                    if (!d.revenue || d.revenue === 0) {
                        return `<span style="font-weight:700;font-size:12px">${month}</span><br/><span style="color:#7faaaa;font-size:11px">Sin ventas este mes</span>`;
                    }
                    const unitsLabel = d.units === 1 ? 'unidad' : 'unidades';
                    return [
                        `<span style="font-weight:900;font-size:12px">${month}</span>`,
                        `<span style="color:#24B1B1">●</span> Ingresos: <b>${fm(d.revenue)}</b>`,
                        `<span style="color:#7faaaa;font-size:10px">${d.units} ${unitsLabel} vendidas</span>`,
                    ].join('<br/>');
                },
            },
            legend: { show: false },
            xAxis: {
                type: 'category',
                data: labels,
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: {
                    color: '#7faaaa',
                    fontSize: 10,
                    fontWeight: 500,
                    formatter: (v) => v.charAt(0).toUpperCase() + v.slice(1),
                },
            },
            yAxis: {
                type: 'value',
                axisLabel: {
                    fontSize: 9,
                    color: '#7faaaa',
                    formatter: (v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v,
                },
                splitLine: { lineStyle: { color: '#FFE8D6', type: 'dashed' } },
                axisLine: { show: false },
                axisTick: { show: false },
            },
            series: [
                {
                    name: 'Ingresos',
                    type: 'bar',
                    data: sliced.map((d) => d.revenue),
                    barMaxWidth: 44,
                    showBackground: true,
                    backgroundStyle: {
                        color: '#FFE8D6',
                        borderRadius: [6, 6, 0, 0],
                    },
                    itemStyle: {
                        borderRadius: [6, 6, 0, 0],
                        color: (p) => {
                            if (!p.value || p.value === 0) return 'rgba(157,178,191,0.25)';
                            return p.dataIndex === lastIdx ? '#1a9a9a' : '#24B1B1';
                        },
                    },
                    emphasis: {
                        itemStyle: {
                            color: (p) => {
                                if (!p.value || p.value === 0) return 'rgba(157,178,191,0.4)';
                                return p.dataIndex === lastIdx ? '#158a8a' : '#1a9a9a';
                            },
                        },
                    },
                    label: {
                        show: true,
                        position: 'top',
                        fontSize: 9,
                        fontWeight: 'bold',
                        color: '#4a6060',
                        formatter: (p) => p.value > 0 ? `Bs ${Number(p.value).toFixed(0)}` : '',
                    },
                },
            ],
            grid: { left: 8, right: 8, top: 30, bottom: 8, containLabel: true },
            ...(period === 'all' && sliced.length > 8 ? {
                dataZoom: [{ type: 'inside', start: Math.max(0, 100 - (8 / sliced.length) * 100), end: 100 }],
            } : {}),
        };
    }, [sliced, period]);

    const onEvents = useMemo(() => ({
        click: (params) => {
            if (onMonthClick && sliced[params.dataIndex]) {
                onMonthClick(sliced[params.dataIndex]);
            }
        },
    }), [sliced, onMonthClick]);

    return (
        <div className="card-hover overflow-hidden rounded-2xl border border-card-soft bg-white shadow-sm">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-card-light px-4 py-2.5">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f0fdfa]">
                        <TrendingUp size={16} strokeWidth={2.2} className="text-[#24B1B1]" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-[#007979]">Ingresos mensuales</h2>
                        <p className="text-[11px] text-[#4a6060]/60">
                            Total vendido por mes en bolivianos
                        </p>
                    </div>
                </div>

                {!isLoading && (
                    <div className="flex items-center gap-4">
                        {/* Ingreso del mes actual */}
                        <div className="text-right">
                            <p className="text-[18px] font-black tabular-nums leading-none text-[#24B1B1]">
                                {fm(thisMonthRevenue)}
                            </p>
                            <div className="mt-0.5 flex items-center justify-end gap-1">
                                <p className="text-[10px] text-[#4a6060]/50">este mes</p>
                                {trend !== null && (
                                    <span
                                        className="text-[9px] font-bold"
                                        style={{ color: trend >= 0 ? '#22c55e' : '#ef4444' }}
                                    >
                                        {trend >= 0 ? `+${trend}%` : `${trend}%`}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Selector de periodo */}
                        <div className="flex gap-0.5 rounded-lg border border-card-soft bg-bg-softer p-0.5">
                            {PERIODS.map(({ key, label }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setPeriod(key)}
                                    className={`rounded-md px-2.5 py-1 text-[10px] font-bold transition ${
                                        period === key
                                            ? 'bg-[#007979] text-white shadow-sm'
                                            : 'text-[#4a6060]/60 hover:text-[#007979]'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Resumen de unidades vendidas */}
            {!isLoading && (
                <div className="flex items-center justify-between border-b border-card-light bg-bg-softer px-4 py-1.5">
                    <div className="flex items-center gap-2">
                        <ShoppingBag size={12} className="text-[#4a6060]" />
                        <span className="text-[11px] text-[#4a6060]">
                            Unidades vendidas este mes:
                        </span>
                        <span className="text-[11px] font-bold text-[#007979]">
                            {thisMonthUnits} {thisMonthUnits === 1 ? 'unidad' : 'unidades'}
                        </span>
                    </div>
                    {period === 'all' && sliced.length > 8 && (
                        <span className="text-[10px] text-[#7faaaa]">Desliza para ver más</span>
                    )}
                </div>
            )}

            {/* Gráfica */}
            <div className="px-3 pb-2 pt-2">
                {isLoading ? (
                    <Skeleton />
                ) : sliced.length === 0 ? (
                    <div className="flex h-[160px] items-center justify-center">
                        <p className="text-center text-sm text-[#7faaaa]">
                            Aún no hay ventas registradas para este periodo
                        </p>
                    </div>
                ) : (
                    <div className="relative">
                        <ReactECharts
                            option={option}
                            onEvents={onEvents}
                            notMerge
                            style={{ height: '160px', cursor: 'pointer' }}
                        />
                        {!hasAnyRevenue && (
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <p className="rounded-lg bg-white/90 px-4 py-2 text-center text-sm text-[#7faaaa] shadow-sm">
                                    Aún no hay ventas registradas para este periodo
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
