import React, { useState } from 'react';
import {
    ChevronDown,
    Search,
    ShoppingBag,
    ShoppingCart,
    SlidersHorizontal,
} from 'lucide-react';
import ProductVisual from './ProductVisual';
import { formatMoney } from '../../utils/formatMoney';

export default function ProductCatalog({
    products,
    categories,
    search,
    categoryFilter,
    advancedFiltersOpen,
    advancedFilters,
    advancedFilterOptions,
    sort,
    loading,
    onSearchChange,
    onCategoryChange,
    onToggleFilters,
    onAdvancedFilterChange,
    onSortChange,
    onAddToCart,
    onClearFilters,
}) {
    const hasActiveFilters = search !== ''
        || categoryFilter !== ''
        || Object.values(advancedFilters).some((v) => v !== '');
    const productGridClass = products.length <= 3
        ? 'grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),250px))] gap-3 xl:grid-cols-[repeat(auto-fit,minmax(230px,260px))]'
        : 'grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3 xl:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]';
    const filterSelects = [
        { key: 'section', label: 'Seccion / Genero', options: advancedFilterOptions.sections },
        { key: 'color', label: 'Color', options: advancedFilterOptions.colors },
        { key: 'size', label: 'Talla / Numero', options: advancedFilterOptions.sizes },
        { key: 'brand', label: 'Marca', options: advancedFilterOptions.brands },
        { key: 'material', label: 'Material', options: advancedFilterOptions.materials },
    ];

    const [bouncingItems, setBouncingItems] = useState(new Set());
    function handleAddToCart(item) {
        if (item.stock_actual <= 0) return;
        onAddToCart(item);
        setBouncingItems((prev) => new Set([...prev, item.id]));
        setTimeout(() => {
            setBouncingItems((prev) => {
                const next = new Set(prev);
                next.delete(item.id);
                return next;
            });
        }, 380);
    }

    return (
        <section className="space-y-3">
            <div className="rounded-md border border-[#E6ECF5] bg-white px-3 py-2.5 shadow-sm">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EEF5FF] text-[#005BFF]">
                        <ShoppingBag size={14} />
                    </span>
                    <div>
                        <h2 className="text-[13px] font-black text-[#111827]">Productos disponibles</h2>
                        <p className="text-[10px] font-semibold text-[#64748B]">
                            {loading ? 'Cargando catalogo...' : `${products.length} producto${products.length !== 1 ? 's' : ''} en pantalla`}
                        </p>
                    </div>
                    </div>
                    <select
                        value={sort}
                        onChange={(event) => onSortChange(event.target.value)}
                        className="h-8 rounded-md border border-[#FFE0C5] bg-white px-2.5 text-[9px] font-black text-[#334155] shadow-sm outline-none transition hover:border-[#24B1B1] focus:border-[#24B1B1] focus:ring-2 focus:ring-[#e0f7f7]"
                    >
                        <option value="relevance">Relevancia</option>
                        <option value="name">Nombre</option>
                        <option value="price_asc">Menor precio</option>
                        <option value="price_desc">Mayor precio</option>
                    </select>
                </div>

                <div className="grid gap-2.5 md:grid-cols-[1fr_auto_auto]">
                    <div className="relative">
                        <Search
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                            strokeWidth={2.4}
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => onSearchChange(event.target.value)}
                            placeholder="Buscar por nombre, codigo o categoria..."
                            className="h-9 w-full rounded-md border border-[#FFE0C5] bg-white pl-9 pr-3 text-[11px] font-semibold text-[#111827] shadow-sm outline-none placeholder:text-[#94A3B8] focus:border-[#24B1B1] focus:ring-2 focus:ring-[#e0f7f7]"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={onToggleFilters}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-[#FFE0C5] bg-white px-3 text-[10px] font-black text-[#111827] shadow-sm transition hover:border-[#24B1B1] hover:text-[#24B1B1]"
                    >
                        <SlidersHorizontal size={13} />
                        {advancedFiltersOpen ? 'Ocultar' : 'Mostrar'}
                        <ChevronDown
                            size={12}
                            className={`text-[#64748B] transition ${advancedFiltersOpen ? 'rotate-180' : ''}`}
                        />
                    </button>
                    <button
                        type="button"
                        onClick={onClearFilters}
                        disabled={!hasActiveFilters}
                        className="inline-flex h-9 items-center justify-center rounded-md border border-[#FFE0C5] bg-white px-3 text-[10px] font-black text-[#112D4E]/70 shadow-sm transition hover:border-[#24B1B1] hover:text-[#24B1B1] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Limpiar filtros
                    </button>
                </div>

                {advancedFiltersOpen && (
                    <div className="filter-panel-enter mt-2.5 grid gap-2 border-t border-[#E2E8F0] pt-2.5 sm:grid-cols-2 lg:grid-cols-5">
                        {filterSelects.map((filter) => (
                            <select
                                key={filter.key}
                                value={advancedFilters[filter.key]}
                                onChange={(event) => onAdvancedFilterChange(filter.key, event.target.value)}
                                className="h-8 rounded-md border border-[#FFE0C5] bg-white px-3 text-[10px] font-semibold text-[#112D4E] shadow-sm outline-none transition focus:border-[#24B1B1] focus:ring-2 focus:ring-[#e0f7f7]"
                            >
                                <option value="">{filter.label}</option>
                                {filter.options.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        ))}
                    </div>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => onCategoryChange('')}
                            className={`h-7 rounded-md border px-3.5 text-[9px] font-black shadow-sm transition ${
                                categoryFilter === ''
                                    ? 'border-[#005BFF] bg-[#005BFF] text-white'
                                    : 'border-[#FFE0C5] bg-white text-[#334155] hover:border-[#24B1B1] hover:text-[#24B1B1]'
                            }`}
                        >
                            Todos
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                type="button"
                                onClick={() => onCategoryChange(String(category.id))}
                                className={`h-7 rounded-md border px-3.5 text-[9px] font-black shadow-sm transition ${
                                    String(category.id) === String(categoryFilter)
                                        ? 'border-[#005BFF] bg-[#005BFF] text-white'
                                        : 'border-[#FFE0C5] bg-white text-[#334155] hover:border-[#24B1B1] hover:text-[#24B1B1]'
                                }`}
                            >
                                {category.nombre}
                            </button>
                        ))}
                </div>
            </div>

            <div className="rounded-md bg-white">
                <div className={productGridClass}>
                    {loading || products.length === 0 ? (
                        <div className="col-span-full rounded-md border border-[#E2E8F0] bg-white px-4 py-12 text-center text-sm font-semibold text-[#64748B]">
                            {loading ? 'Cargando productos...' : 'No hay productos disponibles.'}
                        </div>
                    ) : products.map((item) => (
                        <article
                            key={item.id}
                            className="group relative overflow-hidden rounded-md border border-[#E2E8F0] bg-white p-2.5 shadow-[0_1px_4px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:border-[#93B4E8] hover:shadow-[0_10px_24px_rgba(15,23,42,0.10)]"
                        >
                            {item.stock_actual <= 0 && (
                                <div className="pointer-events-none absolute left-[-18%] top-[48%] z-20 w-[136%] -rotate-12 border-y border-red-200/60 bg-red-500/5 py-1.5 text-center text-[30px] font-black uppercase tracking-[0.18em] text-red-500/65">
                                    Agotado
                                </div>
                            )}
                            <ProductVisual item={item} />
                            <div className="mt-2.5 space-y-1">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="text-[9px] font-black uppercase tracking-wide text-[#64748B]">{item.code}</p>
                                        <h3 className="mt-0.5 min-h-7 text-[13px] font-black leading-tight text-[#111827]">{item.product}</h3>
                                    </div>
                                    {item.stock_actual > 0 && (
                                        <span className="shrink-0 rounded-md bg-green-50 px-2.5 py-1.5 text-[11px] font-black leading-none text-green-700">
                                            {item.stock_actual} u.
                                        </span>
                                    )}
                                </div>
                                <div className="min-h-12 space-y-1 text-[10px] font-semibold leading-snug text-[#475569]">
                                    <p>
                                        {[item.brand, item.material, item.color].filter(Boolean).join(' / ') || 'Sin datos adicionales'}
                                    </p>
                                    <p>
                                        {[item.section, item.variant_type && item.variant_value
                                            ? `${item.variant_type}: ${item.variant_value}`
                                            : item.variant_value].filter(Boolean).join(' / ') || 'Unico'}
                                    </p>
                                </div>
                                <p className="pt-0.5 text-[18px] font-black leading-none text-[#24B1B1]">
                                    {formatMoney(item.sale_price)}
                                </p>
                                <p className="text-[10px] font-semibold text-[#334155]">Ubicacion: {item.location || '-'}</p>
                                <button
                                    type="button"
                                    disabled={item.stock_actual <= 0}
                                    onClick={() => handleAddToCart(item)}
                                    className={`mt-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#005BFF] text-[11px] font-black text-white shadow-sm transition hover:bg-[#004FE0] disabled:cursor-not-allowed disabled:bg-[#94A3B8] ${bouncingItems.has(item.id) ? 'cart-bounce' : ''}`}
                                >
                                    <ShoppingCart size={15} />
                                    Agregar
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
