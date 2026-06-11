import React, { useEffect, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Edit3,
    Eye,
    Package,
    Plus,
    Search,
    Shirt,
    Trash2,
} from 'lucide-react';
import {
    showCreateProductAlert,
    showManageProductDataAlert,
} from '../../components/products/productAlert';
import { categoryService } from '../../services/categoryService';
import { productCatalogService } from '../../services/productCatalogService';
import { productService } from '../../services/productService';
import { getStockStatusClass, STOCK_STATUS } from '../../utils/stockStatus';
import { showSuccessToast } from '../../utils/toast';

function FilterSelect({ label, options = [], value, onChange }) {
    return (
        <select
            aria-label={label}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="flex h-8 w-full items-center justify-between rounded-md border border-[#FFE0C5] bg-white px-3 text-left text-[11px] font-semibold text-[#112D4E] shadow-sm transition hover:border-[#24B1B1]/60 focus:outline-none focus:ring-2 focus:ring-[#FFE0C5]"
        >
            <option value="">{label}</option>
            {options.map((option) => {
                const optionValue = typeof option === 'object' ? option.value : option;
                const optionLabel = typeof option === 'object' ? option.label : option;

                return (
                <option key={optionValue} value={optionValue}>
                    {optionLabel}
                </option>
                );
            })}
        </select>
    );
}

function ProductImage({ imageUrl }) {
    return (
        <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-md bg-[#FFE0C5] text-[#24B1B1]">
            {imageUrl ? (
                <img src={imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
                <Shirt size={16} strokeWidth={2.2} />
            )}
        </div>
    );
}

function StatusBadge({ status }) {
    return (
        <span className={`inline-flex rounded-md px-2.5 py-1 text-[10px] font-black ${getStockStatusClass(status, STOCK_STATUS.IN_STOCK)}`}>
            {status}
        </span>
    );
}

const validationMessage = (error, fallback) => {
    const errors = error.response?.data?.errors;

    if (errors) {
        return Object.values(errors).flat()[0] || fallback;
    }

    return (error.response?.data?.message || fallback).replace(/\s*\(and \d+ more errors?\)/i, '');
};

export default function Productos() {
    const [manageOpen, setManageOpen] = useState(false);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [catalogData, setCatalogData] = useState({});
    const [filterOptions, setFilterOptions] = useState({ categories: [], brands: [] });
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [brandFilter, setBrandFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
        from: 0,
        to: 0,
    });
    const manageMenuRef = useRef(null);
    const lastProductsRequestRef = useRef('');
    const manageItems = ['Marcas', 'Materiales', 'Colores', 'Tallas', 'Medidas', 'Numeros', 'Secciones', 'Ubicaciones'];
    const categoryOptions = useMemo(
        () => (filterOptions.categories ?? []).map((category) => ({ value: category.id, label: category.nombre })).filter((category) => category.label),
        [filterOptions.categories]
    );
    const brandNames = useMemo(
        () => filterOptions.brands ?? [],
        [filterOptions.brands]
    );
    const ensureFormData = async () => {
        const [loadedCategories, loadedCatalogData] = await Promise.all([
            categories.length ? Promise.resolve(categories) : categoryService.list(),
            Object.keys(catalogData).length ? Promise.resolve(catalogData) : productCatalogService.grouped(),
        ]);

        setCategories(loadedCategories);
        setCatalogData(loadedCatalogData);

        return {
            categories: loadedCategories,
            catalogData: loadedCatalogData,
        };
    };

    const loadProducts = async (force = false) => {
        const params = {
            page,
            per_page: pagination.per_page,
            search: debouncedSearch,
            category_id: categoryFilter,
            brand: brandFilter,
            stock_status: statusFilter,
        };
        const requestKey = JSON.stringify(params);

        if (!force && lastProductsRequestRef.current === requestKey) {
            return;
        }

        lastProductsRequestRef.current = requestKey;
        setLoading(true);

        try {
            const response = await productService.table(params);

            setProducts(response.data ?? []);
            setFilterOptions(response.filter_options ?? { categories: [], brands: [] });
            setPagination({
                current_page: response.current_page ?? 1,
                last_page: response.last_page ?? 1,
                per_page: response.per_page ?? 10,
                total: response.total ?? 0,
                from: response.from ?? 0,
                to: response.to ?? 0,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 400);

        return () => window.clearTimeout(timeoutId);
    }, [search]);

    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, categoryFilter, brandFilter, statusFilter]);

    useEffect(() => {
        loadProducts();
    }, [page, debouncedSearch, categoryFilter, brandFilter, statusFilter]);

    useEffect(() => {
        if (!manageOpen) {
            return undefined;
        }

        const handleOutsideClick = (event) => {
            if (!manageMenuRef.current?.contains(event.target)) {
                setManageOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);

        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [manageOpen]);

    const handleCreateProduct = async () => {
        const formData = await ensureFormData();
        const result = await showCreateProductAlert({ ...formData, products });

        if (!result.isConfirmed) {
            return;
        }

        try {
            await productService.create(result.value);
            await loadProducts(true);
            showSuccessToast('Producto guardado');
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudo guardar',
                text: validationMessage(error, 'Revisa los datos del producto.'),
                confirmButtonColor: '#24B1B1',
            });
        }
    };

    const handleEditProduct = async (product) => {
        const [formData, productDetail] = await Promise.all([
            ensureFormData(),
            productService.detail(product.id),
        ]);
        const result = await showCreateProductAlert({ ...formData, products, product: productDetail });

        if (!result.isConfirmed) {
            return;
        }

        try {
            await productService.update(product.id, result.value);
            await loadProducts(true);
            showSuccessToast('Producto actualizado');
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudo actualizar',
                text: validationMessage(error, 'Revisa los datos del producto.'),
                confirmButtonColor: '#24B1B1',
            });
        }
    };

    const handleDeleteProduct = async (product) => {
        const result = await Swal.fire({
            icon: 'warning',
            title: 'Eliminar producto',
            text: `Se eliminara ${product.name}.`,
            showCancelButton: true,
            confirmButtonText: 'Si, eliminar',
            cancelButtonText: 'Cancelar',
            reverseButtons: true,
            buttonsStyling: false,
            background: '#007979',
            color: '#ffffff',
            customClass: {
                popup: 'rounded-lg border-t-4 border-[#24B1B1] bg-[#007979] text-white',
                title: 'text-white',
                htmlContainer: 'text-white/85',
                confirmButton:
                    'inline-flex h-10 items-center justify-center rounded-md bg-red-600 px-5 text-sm font-black text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-200',
                cancelButton:
                    'mr-2 inline-flex h-10 items-center justify-center rounded-md border border-white/30 bg-white/15 px-5 text-sm font-black text-white transition hover:bg-white/25 focus:outline-none',
            },
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            await productService.remove(product.id);
            await loadProducts(true);
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudo eliminar',
                text: error.response?.data?.message || 'Intenta nuevamente.',
                confirmButtonColor: '#24B1B1',
            });
        }
    };

    const handleShowProduct = async (product) => {
        const productDetail = await productService.detail(product.id);
        const variants = productDetail.variants ?? [];

        Swal.fire({
            title: productDetail.name,
            html: `
                <div style="text-align:left;font-size:13px;color:#112D4E">
                    <p style="margin:0 0 8px"><b>Codigo:</b> ${productDetail.code}</p>
                    <p style="margin:0 0 8px"><b>Categoria:</b> ${productDetail.category?.nombre ?? '-'}</p>
                    <p style="margin:0 0 8px"><b>Marca:</b> ${productDetail.brand ?? '-'}</p>
                    <p style="margin:0 0 8px"><b>Material:</b> ${productDetail.material ?? '-'}</p>
                    <p style="margin:0 0 10px"><b>Stock total:</b> ${productDetail.stock}</p>
                    <div style="border-top:1px solid #FFE0C5;padding-top:8px">
                        <b>Variantes:</b>
                        ${variants.length
                            ? variants.map((variant) => `
                                <div style="margin-top:6px;border:1px solid #FFE0C5;border-radius:6px;padding:6px">
                                    ${[variant.section, variant.color, variant.variant_value].filter(Boolean).join(' / ') || 'Unico'}
                                    - Stock: ${variant.stock}
                                </div>
                            `).join('')
                            : '<p>No hay variantes registradas.</p>'}
                    </div>
                </div>
            `,
            confirmButtonColor: '#24B1B1',
            width: 560,
        });
    };

    return (
        <div className="space-y-3 text-[#112D4E]">
            <section className="rounded-md border border-[#FFE0C5] bg-[#FFF0E4] p-2.5 shadow-sm">
                <div className="grid gap-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_auto_auto]">
                    <div className="relative">
                        <Search
                            size={14}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#112D4E]/40"
                            strokeWidth={2.4}
                        />
                        <input
                            type="text"
                            aria-label="Buscar producto"
                            placeholder="Buscar producto..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className="h-8 w-full rounded-md border border-[#FFE0C5] bg-white pl-8 pr-2 text-[11px] font-semibold text-[#112D4E] shadow-sm outline-none transition placeholder:text-[#112D4E]/40 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#FFE0C5]"
                        />
                    </div>
                    <FilterSelect
                        label="Todas las categorias"
                        options={categoryOptions}
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                    />
                    <FilterSelect
                        label="Todas las marcas"
                        options={brandNames}
                        value={brandFilter}
                        onChange={setBrandFilter}
                    />
                    <FilterSelect
                        label="Estado de stock"
                        options={['En stock', 'Stock bajo', 'Sin stock']}
                        value={statusFilter}
                        onChange={setStatusFilter}
                    />

                    <div
                        ref={manageMenuRef}
                        className="relative"
                    >
                        <button
                            type="button"
                            onClick={() => setManageOpen((open) => !open)}
                            className="flex h-8 w-32 items-center justify-center gap-1.5 rounded-md border border-[#24B1B1] bg-white px-2 text-[11px] font-black text-[#24B1B1] shadow-sm transition hover:bg-[#FFF8F2]"
                        >
                            Gestionar datos
                            <ChevronDown size={13} />
                        </button>
                        {manageOpen && (
                            <div className="absolute right-0 top-9 z-20 w-36 overflow-hidden rounded-md border border-[#FFE0C5] bg-white py-1 text-xs shadow-lg">
                                {manageItems.map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={async () => {
                                            setManageOpen(false);
                                            const formData = await ensureFormData();
                                            const result = await showManageProductDataAlert(item, formData.catalogData);

                                            if (result.changed) {
                                                setCatalogData(result.catalogData);
                                            }
                                        }}
                                        className="block w-full px-3 py-2 text-left font-semibold text-[#112D4E]/75 transition hover:bg-[#FFF8F2] hover:text-[#24B1B1]"
                                    >
                                        {item}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleCreateProduct}
                        className="inline-flex h-8 w-36 items-center justify-center gap-1.5 rounded-md bg-[#007979] px-2 text-[11px] font-black text-white shadow-sm transition hover:bg-[#005e5e]"
                    >
                        <Plus size={14} strokeWidth={2.5} />
                        Nuevo producto
                    </button>
                </div>
            </section>

            <section className="card-hover overflow-hidden rounded-md border border-[#FFE0C5] bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] border-collapse text-left">
                        <thead className="bg-[#FFF0E4] text-[10px] font-black uppercase tracking-wide text-[#112D4E]">
                            <tr>
                                <th className="w-10 px-3 py-2.5">#</th>
                                <th className="w-16 px-3 py-2.5">Imagen</th>
                                <th className="px-3 py-2.5">Codigo</th>
                                <th className="px-3 py-2.5">Producto</th>
                                <th className="px-3 py-2.5">Categoria</th>
                                <th className="px-3 py-2.5">Marca</th>
                                <th className="px-3 py-2.5">Material</th>
                                <th className="px-3 py-2.5">Stock</th>
                                <th className="px-3 py-2.5">Estado</th>
                                <th className="w-28 px-3 py-2.5 text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="table-animated divide-y divide-[#FFE0C5] text-xs">
                            {loading || products.length === 0 ? (
                                <tr>
                                    <td colSpan="10" className="px-4 py-10">
                                        {loading ? (
                                            <p className="text-center text-sm text-[#112D4E]/50">Cargando productos...</p>
                                        ) : (
                                            <div className="empty-state-enter flex flex-col items-center gap-2 text-center">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0E4]">
                                                    <Package size={22} strokeWidth={1.7} className="text-[#24B1B1]/50" />
                                                </div>
                                                <p className="text-sm font-bold text-[#112D4E]/45">No hay productos registrados.</p>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                products.map((product) => (
                                    <tr key={product.id} className="bg-white transition hover:bg-[#FFF8F2]">
                                        <td className="px-3 py-2 font-bold text-[#112D4E]/80">
                                            {product.id}
                                        </td>
                                        <td className="px-3 py-2">
                                            <ProductImage imageUrl={product.image_url} />
                                        </td>
                                        <td className="px-3 py-2 font-semibold text-[#112D4E]/75">
                                            {product.code}
                                        </td>
                                        <td className="px-3 py-2 font-black text-[#112D4E]">
                                            {product.name}
                                        </td>
                                        <td className="px-3 py-2 text-[#112D4E]/75">
                                            {product.category?.nombre}
                                        </td>
                                        <td className="px-3 py-2 text-[#112D4E]/75">
                                            {product.brand || '-'}
                                        </td>
                                        <td className="px-3 py-2 text-[#112D4E]/75">
                                            {product.material || '-'}
                                        </td>
                                        <td className="px-3 py-2 font-black text-[#112D4E]/80">
                                            {product.stock}
                                        </td>
                                        <td className="px-3 py-2">
                                            <StatusBadge status={product.status} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <div className="flex justify-center gap-2">
                                                <div className="tooltip-wrap" data-tooltip="Ver">
                                                    <button
                                                        type="button"
                                                        aria-label={`Ver ${product.name}`}
                                                        onClick={() => handleShowProduct(product)}
                                                        className="btn-lift flex h-6.5 w-6.5 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] hover:border-[#24B1B1]"
                                                    >
                                                        <Eye size={13} strokeWidth={2.4} />
                                                    </button>
                                                </div>
                                                <div className="tooltip-wrap" data-tooltip="Editar">
                                                    <button
                                                        type="button"
                                                        aria-label={`Editar ${product.name}`}
                                                        onClick={() => handleEditProduct(product)}
                                                        className="btn-lift flex h-6.5 w-6.5 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] hover:border-[#24B1B1]"
                                                    >
                                                        <Edit3 size={13} strokeWidth={2.4} />
                                                    </button>
                                                </div>
                                                <div className="tooltip-wrap" data-tooltip="Eliminar">
                                                    <button
                                                        type="button"
                                                        aria-label={`Eliminar ${product.name}`}
                                                        onClick={() => handleDeleteProduct(product)}
                                                        className="btn-lift flex h-6.5 w-6.5 items-center justify-center rounded-md border border-red-100 bg-white text-red-600 hover:bg-red-50"
                                                    >
                                                        <Trash2 size={13} strokeWidth={2.4} />
                                                    </button>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-3 border-t border-[#FFE0C5] bg-white px-4 py-2.5 text-xs text-[#112D4E]/65 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        {pagination.total > 0
                            ? `Mostrando ${pagination.from}-${pagination.to} de ${pagination.total} productos`
                            : 'Mostrando 0 productos'}
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={loading || pagination.current_page <= 1}
                            onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] transition hover:border-[#24B1B1] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={15} strokeWidth={2.4} />
                        </button>
                        <button className="h-8 w-8 rounded-md border border-[#24B1B1] bg-[#24B1B1] text-xs font-black text-white">
                            {pagination.current_page}
                        </button>
                        <button
                            type="button"
                            disabled={loading || pagination.current_page >= pagination.last_page}
                            onClick={() => setPage((currentPage) => Math.min(pagination.last_page, currentPage + 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] transition hover:border-[#24B1B1] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronRight size={15} strokeWidth={2.4} />
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
