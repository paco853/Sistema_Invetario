import React from 'react';

function Skeleton() {
    return (
        <div className="relative overflow-hidden rounded-xl bg-white p-5 shadow-sm border border-card-soft animate-pulse">
            <div className="absolute top-0 left-0 h-1 w-full bg-[#DBE2EF]" />
            <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2.5">
                    <div className="h-2.5 w-20 rounded bg-[#DBE2EF]" />
                    <div className="h-9 w-14 rounded bg-[#DBE2EF]" />
                    <div className="h-2.5 w-28 rounded bg-[#DBE2EF]" />
                </div>
                <div className="h-11 w-11 shrink-0 rounded-xl bg-[#DBE2EF]" />
            </div>
        </div>
    );
}

export default function StatCard({ label, value, icon: Icon, accentColor, description, isLoading }) {
    if (isLoading) return <Skeleton />;

    return (
        <div className="relative overflow-hidden rounded-xl bg-white p-5 shadow-sm border border-card-soft">
            <div className="absolute top-0 left-0 h-1 w-full" style={{ backgroundColor: accentColor }} />
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-text-strong/50">
                        {label}
                    </p>
                    <p className="mt-1.5 text-4xl font-black leading-none text-text-strong">
                        {value ?? '—'}
                    </p>
                    {description && (
                        <p className="mt-1.5 text-xs text-text-strong/55">{description}</p>
                    )}
                </div>
                <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${accentColor}1a` }}
                >
                    <Icon size={22} strokeWidth={2} style={{ color: accentColor }} />
                </div>
            </div>
        </div>
    );
}
