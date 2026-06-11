import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { ShoppingBag } from 'lucide-react';

function Skeleton() {
    return (
        <div className="space-y-3 px-5 py-2">
            {[80, 65, 50, 38, 28].map((w, i) => (
                <div key={i} className="flex items-center gap-3">
                    <div className="skeleton-shimmer h-2.5 w-3 shrink-0 rounded" />
                    <div className="skeleton-shimmer h-4 flex-1 rounded-[3px]" style={{ maxWidth: `${w}%` }} />
                    <div className="skeleton-shimmer h-2.5 w-8 shrink-0 rounded" />
                </div>
            ))}
        </div>
    );
}

function EmptyState() {
    return (
        <div className="empty-state-enter flex flex-col items-center justify-center px-6 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-muted">
                <ShoppingBag size={20} strokeWidth={1.8} className="text-[#24B1B1]/40" />
            </div>
            <p className="mt-3 text-sm font-bold text-[#112D4E]/50">Sin datos de ventas</p>
            <p className="mt-1 text-xs text-[#112D4E]/30">Registra ventas para ver los más vendidos.</p>
        </div>
    );
}

export default function TopProducts({ products, isLoading }) {
    const option = useMemo(() => {
        if (!products?.length) return {};

        const sorted = [...products].sort((a, b) => a.total - b.total);

        return {
            animation: true,
            animationDuration: 700,
            tooltip: {
                trigger: 'axis',
                backgroundColor: '#003d3d',
                borderColor: 'transparent',
                borderRadius: 8,
                padding: [6, 10],
                textStyle: { color: '#fff', fontSize: 11, fontWeight: 600 },
                formatter: (params) =>
                    `${params[0].name}: <b>${params[0].value} u.</b>`,
            },
            xAxis: {
                type: 'value',
                show: false,
                min: 0,
            },
            yAxis: {
                type: 'category',
                data: sorted.map((p) => p.name),
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: {
                    color: '#374151',
                    fontSize: 11,
                    fontWeight: 600,
                    width: 100,
                    overflow: 'truncate',
                },
            },
            series: [
                {
                    type: 'bar',
                    data: sorted.map((p) => p.total),
                    barMaxWidth: 20,
                    itemStyle: {
                        color: '#24B1B1',
                        borderRadius: [0, 4, 4, 0],
                        opacity: 0.85,
                    },
                    emphasis: {
                        itemStyle: { opacity: 1, color: '#1a9a9a' },
                    },
                    label: {
                        show: true,
                        position: 'right',
                        color: '#6B7280',
                        fontSize: 10,
                        fontWeight: 'bold',
                        formatter: '{c} u.',
                    },
                },
            ],
            grid: {
                left: 8,
                right: 44,
                top: 4,
                bottom: 4,
                containLabel: true,
            },
        };
    }, [products]);

    const totalSold = products?.reduce((s, p) => s + p.total, 0) ?? 0;

    return (
        <div className="card-hover overflow-hidden rounded-2xl border border-card-soft bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-card-light px-4 py-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-muted">
                    <ShoppingBag size={16} strokeWidth={2.2} className="text-[#24B1B1]" />
                </div>
                <div>
                    <h2 className="text-sm font-bold text-[#112D4E]">Productos Más Vendidos</h2>
                    <p className="text-[11px] text-[#112D4E]/40">
                        {isLoading
                            ? 'Cargando...'
                            : products?.length
                                ? `Top ${products.length} · ${totalSold} u. vendidas`
                                : 'Sin datos'}
                    </p>
                </div>
            </div>

            <div className="py-3">
                {isLoading ? (
                    <Skeleton />
                ) : !products?.length ? (
                    <EmptyState />
                ) : (
                    <ReactECharts
                        option={option}
                        notMerge
                        style={{ height: `${products.length * 30 + 12}px`, minHeight: '100px', maxHeight: '180px' }}
                    />
                )}
            </div>
        </div>
    );
}
