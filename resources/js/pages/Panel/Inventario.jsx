import React, { useEffect, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';
import {
    ArrowRight,
    BarChart3,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Edit3,
    Eye,
    FileText,
    MapPin,
    Package,
    Plus,
    Search,
    Save,
    Shirt,
    Truck,
    User,
    X,
} from 'lucide-react';
import { inventoryMovementService } from '../../services/inventoryMovementService';
import { productCatalogService } from '../../services/productCatalogService';
import { getStockStatusClass } from '../../utils/stockStatus';
import { showSuccessToast } from '../../utils/toast';

const inputClass =
    'h-8 w-full rounded-md border border-[#FFE0C5] bg-white px-2.5 text-[10px] font-semibold text-[#112D4E] outline-none placeholder:text-[#112D4E]/35 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#FFE0C5]';

const today = new Date().toISOString().slice(0, 10);
const noLocationValue = '__NO_LOCATION__';

const validationMessage = (error, fallback) => {
    const errors = error.response?.data?.errors;

    if (errors) {
        return Object.values(errors).flat()[0] || fallback;
    }

    return error.response?.data?.message || fallback;
};

function FilterSelect({ label, options = [], value, onChange }) {
    return (
        <select
            aria-label={label}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={inputClass}
        >
            <option value="">{label}</option>
            {options.map((option) => (
                <option key={option} value={option}>
                    {option}
                </option>
            ))}
        </select>
    );
}

function StatusBadge({ status }) {
    return (
        <span className={`inline-flex rounded-md px-2 py-0.5 text-[9px] font-black ${getStockStatusClass(status)}`}>
            {status}
        </span>
    );
}

function Field({ label, required, children }) {
    return (
        <label className="block">
            <span className="mb-1 block text-[10px] font-black text-[#112D4E]">
                {label}
                {required && <span className="text-red-500"> *</span>}
            </span>
            {children}
        </label>
    );
}

function IconInput({ icon: Icon, placeholder, value, onChange, type = 'text', disabled = false }) {
    return (
        <div className="relative">
            <Icon size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#24B1B1]/70" />
            <input
                type={type}
                disabled={disabled}
                value={value}
                onChange={(event) => onChange?.(event.target.value)}
                placeholder={placeholder}
                className={`${inputClass} pl-7 ${disabled ? 'bg-[#FFF8F2] text-[#112D4E]/55' : ''}`}
            />
        </div>
    );
}

function variantLabel(product, variant) {
    return [product.code, product.name, variantColorSize(variant)].filter(Boolean).join(' · ');
}

function variantText(variant) {
    const variantValue = variant.variant_type && variant.variant_type !== 'Unico'
        ? `${variant.variant_type}: ${variant.variant_value}`
        : variant.variant_value;

    return [variant.section, variant.color, variantValue].filter(Boolean).join(' / ') || 'Unico';
}

function variantColorSize(variant) {
    return [variant.color, variant.variant_value].filter(Boolean).join(' / ') || 'Unico';
}

function movementSummary(movement) {
    if (!movement) {
        return '-';
    }

    const date = formatDate(movement.movement_date);

    if (movement.type === 'Entrada') {
        return `Entrada +${movement.quantity} - ${date}`;
    }

    if (movement.type === 'Ajuste') {
        return `Ajuste a ${movement.new_stock} - ${date}`;
    }

    if (movement.type === 'Salida por venta') {
        return `Venta -${movement.quantity} - ${date}`;
    }

    return `Salida -${movement.quantity} - ${date}`;
}

function variantSearchText(product, variant) {
    return [
        product.code,
        product.name,
        product.category?.nombre,
        product.brand,
        product.material,
        variant.section,
        variant.color,
        variant.variant_type,
        variant.variant_value,
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
}

function formatDate(value) {
    if (!value) {
        return '';
    }

    const [year, month, day] = value.slice(0, 10).split('-');
    return `${day}/${month}/${year}`;
}

function escapeHtml(value) {
    return String(value ?? '-')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function MovementModal({ variants, locations, initialVariantId = '', onClose, onSaved }) {
    const initialSelectedItem = variants.find((item) => String(item.variant.id) === String(initialVariantId));
    const [form, setForm] = useState({
        type: 'Entrada',
        movement_date: today,
        product_variant_id: initialVariantId,
        location: '',
        quantity: '',
        invoice_number: '',
        supplier: '',
        reason: '',
        responsible: 'Admin Verito',
        observations: '',
    });
    const [saving, setSaving] = useState(false);
    const [variantQuery, setVariantQuery] = useState(
        initialSelectedItem ? variantLabel(initialSelectedItem.product, initialSelectedItem.variant) : ''
    );
    const [variantResultsOpen, setVariantResultsOpen] = useState(false);

    const selectedItem = useMemo(
        () => variants.find((item) => String(item.variant.id) === String(form.product_variant_id)),
        [variants, form.product_variant_id]
    );
    const variantResults = useMemo(() => {
        const words = variantQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);

        if (words.length === 0) {
            return variants.slice(0, 8);
        }

        return variants
            .filter(({ product, variant }) => {
                const text = variantSearchText(product, variant);
                return words.every((word) => text.includes(word));
            })
            .slice(0, 8);
    }, [variantQuery, variants]);
    const currentStock = selectedItem?.variant.stock ?? 0;
    const quantity = Number(form.quantity || 0);
    const newStock = form.type === 'Entrada'
        ? currentStock + quantity
        : form.type === 'Salida manual'
            ? currentStock - quantity
            : quantity;

    const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));
    const selectVariant = (item) => {
        updateForm('product_variant_id', item.variant.id);
        setVariantQuery(variantLabel(item.product, item.variant));
        setVariantResultsOpen(false);
    };

    const handleSubmit = async () => {
        setSaving(true);

        try {
            const movement = await inventoryMovementService.create({
                ...form,
                quantity: Number(form.quantity || 0),
            });
            showSuccessToast('Movimiento guardado');
            onSaved(movement);
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudo guardar',
                text: validationMessage(error, 'Revisa los datos del movimiento.'),
                confirmButtonColor: '#24B1B1',
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/55 px-4 py-4">
            <div className="max-h-[92vh] w-full max-w-[620px] overflow-y-auto rounded-lg border border-[#FFE0C5] bg-white shadow-2xl">
                <div className="flex items-start justify-between px-5 pb-2 pt-4">
                    <div>
                        <h2 className="text-lg font-black text-[#112D4E]">Nuevo movimiento</h2>
                        <p className="mt-0.5 text-[10px] font-semibold text-[#112D4E]/60">
                            Registra entradas, ajustes o salidas manuales. Las ventas se descuentan desde Punto de Venta.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#24B1B1] transition hover:bg-[#FFF8F2]"
                    >
                        <X size={17} />
                    </button>
                </div>

                <div className="grid gap-2 px-5 pb-3 md:grid-cols-2">
                    <Field label="Tipo de movimiento" required>
                        <select
                            value={form.type}
                            onChange={(event) => updateForm('type', event.target.value)}
                            className={`${inputClass} border-[#24B1B1] font-black shadow-sm`}
                        >
                            <option value="Entrada">+ Entrada</option>
                            <option value="Ajuste">+/- Ajuste</option>
                            <option value="Salida manual">- Salida manual</option>
                        </select>
                    </Field>
                    <Field label="Fecha" required>
                        <IconInput
                            icon={CalendarDays}
                            type="date"
                            value={form.movement_date}
                            onChange={(value) => updateForm('movement_date', value)}
                        />
                    </Field>
                    <Field label="Stock actual">
                        <IconInput icon={Package} value={`${currentStock} unidades`} disabled />
                    </Field>
                    <Field label="Variante" required>
                        <div className="relative">
                            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#24B1B1]/70" />
                            <input
                                type="text"
                                value={variantQuery}
                                onFocus={() => setVariantResultsOpen(true)}
                                onBlur={() => window.setTimeout(() => setVariantResultsOpen(false), 120)}
                                onChange={(event) => {
                                    setVariantQuery(event.target.value);
                                    updateForm('product_variant_id', '');
                                    setVariantResultsOpen(true);
                                }}
                                placeholder="Buscar por producto, marca, material, color..."
                                className={`${inputClass} pl-7`}
                            />
                            {variantResultsOpen && (
                                <div className="absolute left-0 top-9 z-20 max-h-56 w-full overflow-y-auto rounded-md border border-[#FFE0C5] bg-white shadow-xl">
                                    {variantResults.length === 0 ? (
                                        <div className="px-3 py-3 text-[11px] font-semibold text-[#112D4E]/55">
                                            No hay variantes con esa busqueda.
                                        </div>
                                    ) : (
                                        variantResults.map((item) => (
                                            <button
                                                key={item.variant.id}
                                                type="button"
                                                onMouseDown={(event) => {
                                                    event.preventDefault();
                                                    selectVariant(item);
                                                }}
                                                className="block w-full border-b border-[#FFE0C5] px-3 py-2 text-left text-[10px] text-[#112D4E] transition last:border-b-0 hover:bg-[#FFF8F2]"
                                            >
                                                <span className="block font-black">
                                                    {item.product.code} · {item.product.name}
                                                </span>
                                                <span className="mt-0.5 block font-semibold text-[#112D4E]/80">
                                                    {variantColorSize(item.variant)} · Stock: {item.variant.stock}
                                                </span>
                                                <span className="mt-0.5 block text-[#112D4E]/60">
                                                    {[item.product.category?.nombre, item.product.brand, item.product.material, item.variant.section]
                                                        .filter(Boolean)
                                                        .join(' · ') || 'Sin datos adicionales'}
                                                </span>
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                        {selectedItem && (
                            <div className="mt-1 rounded-md border border-[#FFE0C5] bg-[#F7FBFF] px-2 py-1.5 text-[9px] font-semibold text-[#112D4E]/75">
                                <div className="flex flex-wrap items-center gap-1">
                                    <span className="rounded bg-white px-1.5 py-0.5 font-black text-[#112D4E]">
                                        {selectedItem.product.name}
                                    </span>
                                    <span className="rounded bg-white px-1.5 py-0.5">
                                        Cat: {selectedItem.product.category?.nombre || '-'}
                                    </span>
                                    <span className="rounded bg-white px-1.5 py-0.5">
                                        Marca: {selectedItem.product.brand || '-'}
                                    </span>
                                    <span className="rounded bg-white px-1.5 py-0.5">
                                        Mat: {selectedItem.product.material || '-'}
                                    </span>
                                    <span className="rounded bg-white px-1.5 py-0.5">
                                        Sec: {selectedItem.variant.section || '-'}
                                    </span>
                                    <span className="rounded bg-white px-1.5 py-0.5">
                                        {variantColorSize(selectedItem.variant)}
                                    </span>
                                    <span className="rounded bg-[#FFE0C5] px-1.5 py-0.5 font-black text-[#112D4E]">
                                        Stock: {selectedItem.variant.stock}
                                    </span>
                                </div>
                            </div>
                        )}
                    </Field>
                    <Field label="Ubicacion" required>
                        <div className="relative">
                            <MapPin size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#24B1B1]/70" />
                            <select
                                value={form.location}
                                onChange={(event) => updateForm('location', event.target.value)}
                                className={`${inputClass} pl-7`}
                            >
                                <option value="">Seleccionar ubicacion...</option>
                                {locations.map((location) => (
                                    <option key={location} value={location}>
                                        {location}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </Field>
                    <Field label={form.type === 'Ajuste' ? 'Nuevo stock' : 'Cantidad'} required>
                        <IconInput
                            icon={Package}
                            type="number"
                            placeholder={form.type === 'Ajuste' ? 'Ej. 20' : 'Ej. 5'}
                            value={form.quantity}
                            onChange={(value) => updateForm('quantity', value)}
                        />
                    </Field>
                    <Field label="N factura / nota (opcional)">
                        <IconInput
                            icon={FileText}
                            placeholder="Ej. compra, conteo o nota interna"
                            value={form.invoice_number}
                            onChange={(value) => updateForm('invoice_number', value)}
                        />
                    </Field>
                    <Field label="Proveedor (opcional)">
                        <IconInput
                            icon={Truck}
                            placeholder="Buscar proveedor..."
                            value={form.supplier}
                            onChange={(value) => updateForm('supplier', value)}
                        />
                    </Field>
                    <Field label="Motivo" required>
                        <IconInput
                            icon={ClipboardList}
                            placeholder="Ej. compra a proveedor, conteo fisico, producto dañado"
                            value={form.reason}
                            onChange={(value) => updateForm('reason', value)}
                        />
                    </Field>
                    <Field label="Responsable" required>
                        <IconInput
                            icon={User}
                            placeholder="Responsable"
                            value={form.responsible}
                            onChange={(value) => updateForm('responsible', value)}
                        />
                    </Field>
                    <div className="md:col-span-2">
                        <Field label="Observaciones (opcional)">
                            <textarea
                                value={form.observations}
                                onChange={(event) => updateForm('observations', event.target.value)}
                                placeholder="Agregar observaciones del movimiento..."
                                className="min-h-10 w-full resize-none rounded-md border border-[#FFE0C5] bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#112D4E] outline-none placeholder:text-[#112D4E]/35 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#FFE0C5]"
                            />
                        </Field>
                    </div>
                    <div className="md:col-span-2">
                        <div className="flex h-9 items-center justify-center gap-4 rounded-md border border-[#BFD7F1] bg-[#F7FBFF] text-[11px] font-black text-[#112D4E]">
                            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FFE0C5] text-[#24B1B1]">
                                <BarChart3 size={14} />
                            </span>
                            <span>Stock actual:</span>
                            <span>{currentStock}</span>
                            <ArrowRight size={15} className="text-[#24B1B1]" />
                            <span>Nuevo stock:</span>
                            <span className={newStock < 0 ? 'text-red-600' : 'text-green-600'}>
                                {Number.isFinite(newStock) ? newStock : currentStock}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between px-5 pb-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-8 w-32 rounded-md border border-[#FFE0C5] bg-white text-[11px] font-black text-[#112D4E] shadow-sm transition hover:bg-[#FFF8F2]"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={saving}
                        className="inline-flex h-8 w-48 items-center justify-center gap-2 rounded-md bg-[#24B1B1] text-[11px] font-black text-white shadow-sm transition hover:bg-[#005e5e] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Save size={14} />
                        {saving ? 'Guardando...' : 'Guardar movimiento'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function InventoryEditModal({ item, locations, onClose, onSaved }) {
    const [form, setForm] = useState({
        location: item.variant.location || (item.location === '-' ? noLocationValue : item.location) || noLocationValue,
        min_stock: item.minStock ?? 0,
        internal_observation: item.variant.internal_observation ?? '',
    });
    const [saving, setSaving] = useState(false);
    const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));

    const handleSubmit = async () => {
        setSaving(true);

        try {
            await inventoryMovementService.updateVariantControl(item.variant.id, {
                ...form,
                location: form.location,
                min_stock: Number(form.min_stock || 0),
            });
            showSuccessToast('Inventario actualizado');
            onSaved();
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudo actualizar',
                text: validationMessage(error, 'Revisa los datos de inventario.'),
                confirmButtonColor: '#24B1B1',
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#112D4E]/55 px-4 py-4">
            <div className="w-full max-w-[480px] rounded-lg border border-[#FFE0C5] bg-white shadow-2xl">
                <div className="flex items-start justify-between px-5 pb-2 pt-4">
                    <div>
                        <h2 className="text-lg font-black text-[#112D4E]">Editar inventario</h2>
                        <p className="mt-0.5 text-[10px] font-semibold text-[#112D4E]/60">
                            Datos de control. El stock se cambia desde Nuevo movimiento.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#24B1B1] transition hover:bg-[#FFF8F2]"
                    >
                        <X size={17} />
                    </button>
                </div>

                <div className="grid gap-2 px-5 pb-3 md:grid-cols-2">
                    <Field label="Producto">
                        <IconInput icon={Shirt} value={item.product.name} disabled />
                    </Field>
                    <Field label="Codigo">
                        <IconInput icon={FileText} value={item.product.code} disabled />
                    </Field>
                    <Field label="Variante">
                        <IconInput icon={Package} value={variantText(item.variant)} disabled />
                    </Field>
                    <Field label="Stock actual">
                        <IconInput icon={Package} value={`${item.variant.stock} unidades`} disabled />
                    </Field>
                    <Field label="Ubicacion">
                        <div className="relative">
                            <MapPin size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#24B1B1]/70" />
                            <select
                                value={form.location}
                                onChange={(event) => updateForm('location', event.target.value)}
                                className={`${inputClass} pl-7`}
                            >
                                <option value={noLocationValue}>Sin ubicacion</option>
                                {locations.map((location) => (
                                    <option key={location} value={location}>
                                        {location}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </Field>
                    <Field label="Stock minimo" required>
                        <IconInput
                            icon={Package}
                            type="number"
                            placeholder="Ej. 5"
                            value={form.min_stock}
                            onChange={(value) => updateForm('min_stock', value)}
                        />
                    </Field>
                    <div className="md:col-span-2">
                        <Field label="Observacion interna">
                            <textarea
                                value={form.internal_observation}
                                onChange={(event) => updateForm('internal_observation', event.target.value)}
                                placeholder="Nota interna para control de inventario..."
                                className="min-h-16 w-full resize-none rounded-md border border-[#FFE0C5] bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#112D4E] outline-none placeholder:text-[#112D4E]/35 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#FFE0C5]"
                            />
                        </Field>
                    </div>
                </div>

                <div className="flex items-center justify-between px-5 pb-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-8 w-28 rounded-md border border-[#FFE0C5] bg-white text-[11px] font-black text-[#112D4E] shadow-sm transition hover:bg-[#FFF8F2]"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={saving}
                        className="inline-flex h-8 w-40 items-center justify-center gap-2 rounded-md bg-[#24B1B1] text-[11px] font-black text-white shadow-sm transition hover:bg-[#005e5e] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Save size={14} />
                        {saving ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Inventario() {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingInventoryItem, setEditingInventoryItem] = useState(null);
    const [initialVariantId, setInitialVariantId] = useState('');
    const [variantRows, setVariantRows] = useState([]);
    const [locations, setLocations] = useState([]);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [movementFilter, setMovementFilter] = useState('');
    const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
    const [sectionFilter, setSectionFilter] = useState('');
    const [colorFilter, setColorFilter] = useState('');
    const [sizeFilter, setSizeFilter] = useState('');
    const [brandFilter, setBrandFilter] = useState('');
    const [materialFilter, setMaterialFilter] = useState('');
    const [locationFilter, setLocationFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [allItemsForOptions, setAllItemsForOptions] = useState([]);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
        from: 0,
        to: 0,
    });
    const lastInventoryRequestRef = useRef('');

    const loadData = async (force = false) => {
        const params = {
            page,
            per_page: pagination.per_page,
            search: debouncedSearch,
            category: categoryFilter,
            stock_status: statusFilter,
            movement_type: movementFilter,
            section: sectionFilter,
            color: colorFilter,
            size: sizeFilter,
            brand: brandFilter,
            material: materialFilter,
            location: locationFilter,
        };
        const requestKey = JSON.stringify(params);

        if (!force && lastInventoryRequestRef.current === requestKey) {
            return;
        }

        lastInventoryRequestRef.current = requestKey;
        setLoading(true);

        const stockResponse = await inventoryMovementService.stock(params);

        setVariantRows((stockResponse.data ?? []).map((item) => {
            const lastMovement = item.last_movement;
            const product = {
                id: item.product_id,
                code: item.code,
                name: item.product,
                brand: item.brand,
                material: item.material,
                image_url: item.product_image_url || item.image_url,
                category: item.category ? {
                    id: item.category_id,
                    nombre: item.category,
                } : null,
            };
            const variant = {
                id: item.id,
                product_id: item.product_id,
                brand: item.brand,
                material: item.material,
                section: item.section,
                color: item.color,
                variant_type: item.variant_type,
                variant_value: item.variant_value,
                stock: item.stock_actual,
                min_stock: item.stock_minimo,
                purchase_price: item.purchase_price,
                sale_price: item.sale_price,
                image_url: item.image_url,
                location: item.location,
                internal_observation: item.internal_observation,
            };
            const location = variant.location === noLocationValue
                ? '-'
                : variant.location || lastMovement?.location || '-';

            return {
                product,
                variant,
                minStock: item.stock_minimo,
                status: item.status,
                lastMovement,
                location,
                movementText: movementSummary(lastMovement),
            };
        }));
        setPagination({
            current_page: stockResponse.current_page ?? 1,
            last_page: stockResponse.last_page ?? 1,
            per_page: stockResponse.per_page ?? 10,
            total: stockResponse.total ?? 0,
            from: stockResponse.from ?? 0,
            to: stockResponse.to ?? 0,
        });
        setLoading(false);
    };

    const ensureLocations = async () => {
        if (locations.length > 0) {
            return locations;
        }

        const catalogData = await productCatalogService.grouped();
        const loadedLocations = (catalogData.Ubicaciones ?? []).map((item) => item.name);

        setLocations(loadedLocations);

        return loadedLocations;
    };

    // Carga inicial sin filtros — solo para poblar las opciones de los dropdowns
    useEffect(() => {
        inventoryMovementService.stock({ per_page: 500 })
            .then((response) => setAllItemsForOptions(response.data ?? []))
            .catch(() => {});
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 400);

        return () => window.clearTimeout(timeoutId);
    }, [search]);

    useEffect(() => {
        setPage(1);
    }, [
        debouncedSearch,
        categoryFilter,
        statusFilter,
        movementFilter,
        sectionFilter,
        colorFilter,
        sizeFilter,
        brandFilter,
        materialFilter,
        locationFilter,
    ]);

    useEffect(() => {
        loadData();
    }, [
        page,
        debouncedSearch,
        categoryFilter,
        statusFilter,
        movementFilter,
        sectionFilter,
        colorFilter,
        sizeFilter,
        brandFilter,
        materialFilter,
        locationFilter,
    ]);

    const categoryNames = useMemo(
        () => [...new Set(allItemsForOptions.map((x) => x.category).filter(Boolean))].sort(),
        [allItemsForOptions]
    );
    const hasActiveFilters = Boolean(
        search
        || categoryFilter
        || statusFilter
        || movementFilter
        || sectionFilter
        || colorFilter
        || sizeFilter
        || brandFilter
        || materialFilter
        || locationFilter
    );
    const clearFilters = () => {
        setSearch('');
        setCategoryFilter('');
        setStatusFilter('');
        setMovementFilter('');
        setSectionFilter('');
        setColorFilter('');
        setSizeFilter('');
        setBrandFilter('');
        setMaterialFilter('');
        setLocationFilter('');
    };

    const advancedFilterOptions = useMemo(() => {
        const sort = (arr) => [...arr].sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }));
        const uniq = (arr) => sort([...new Set(arr.filter(Boolean))]);
        return {
            sections:  uniq(allItemsForOptions.map((x) => x.section)),
            colors:    uniq(allItemsForOptions.map((x) => x.color)),
            sizes:     uniq(allItemsForOptions.map((x) => x.variant_value)),
            brands:    uniq(allItemsForOptions.map((x) => x.brand)),
            materials: uniq(allItemsForOptions.map((x) => x.material)),
            locations: uniq(allItemsForOptions.map((x) => x.location).filter((v) => v && v !== '-')),
        };
    }, [allItemsForOptions]);

    const filteredRows = variantRows;

    const handleSavedMovement = async (movement) => {
        setModalOpen(false);
        setInitialVariantId('');

        await loadData(true);
    };

    const handleSavedInventoryControl = async () => {
        setEditingInventoryItem(null);
        await loadData(true);
    };

    const openMovementModal = async (variantId = '') => {
        await ensureLocations();
        setInitialVariantId(variantId);
        setModalOpen(true);
    };

    const openInventoryEditModal = async (item) => {
        await ensureLocations();
        setEditingInventoryItem(item);
    };

    const showVariantDetail = ({ product, variant, minStock, status, location, movementText }) => {
        const imageUrl = variant.image_url || product.image_url;
        const statusClass = status === 'Stock bajo'
            ? 'background:#FEF2F2;color:#DC2626'
            : status === 'Agotado'
                ? 'background:#FFF8F2;color:#4a6060'
                : 'background:#ECFDF5;color:#047857';

        Swal.fire({
            title: '',
            html: `
                <div style="text-align:left;color:#112D4E">
                    <div style="display:grid;grid-template-columns:92px 1fr;gap:16px;align-items:center;margin-bottom:16px">
                        <div style="height:92px;width:92px;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid #FFE0C5;border-radius:8px;background:#F9F7F7;color:#24B1B1;font-weight:900">
                            ${imageUrl
                                ? `<img src="${escapeHtml(imageUrl)}" alt="" style="height:100%;width:100%;object-fit:cover">`
                                : 'SIN<br>IMAGEN'}
                        </div>
                        <div>
                            <p style="margin:0 0 4px;font-size:11px;font-weight:900;color:#24B1B1;text-transform:uppercase;letter-spacing:.04em">${escapeHtml(product.category?.nombre)}</p>
                            <h2 style="margin:0;color:#112D4E;font-size:28px;font-weight:900;line-height:1.05">${escapeHtml(product.name)}</h2>
                            <p style="margin:8px 0 0;font-size:13px;color:#112D4E99"><b>Codigo:</b> ${escapeHtml(product.code)}</p>
                        </div>
                    </div>

                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
                        <div style="border:1px solid #FFE0C5;border-radius:8px;padding:10px;background:#FCFCFD">
                            <p style="margin:0 0 8px;font-size:12px;font-weight:900;color:#24B1B1">Datos de variante</p>
                            <div style="display:grid;gap:5px;font-size:13px;line-height:1.35">
                                <span><b>Marca:</b> ${escapeHtml(variant.brand || product.brand)}</span>
                                <span><b>Material:</b> ${escapeHtml(variant.material || product.material)}</span>
                                <span><b>Seccion:</b> ${escapeHtml(variant.section)}</span>
                                <span><b>Color:</b> ${escapeHtml(variant.color)}</span>
                                <span><b>${escapeHtml(variant.variant_type || 'Variante')}:</b> ${escapeHtml(variant.variant_value)}</span>
                            </div>
                        </div>

                        <div style="border:1px solid #FFE0C5;border-radius:8px;padding:10px;background:#FCFCFD">
                            <p style="margin:0 0 8px;font-size:12px;font-weight:900;color:#24B1B1">Stock y precios</p>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px">
                                <div><b>Stock</b><br><span style="font-size:18px;font-weight:900">${variant.stock}</span></div>
                                <div><b>Minimo</b><br><span style="font-size:18px;font-weight:900">${minStock}</span></div>
                                <div><b>Compra</b><br>Bs ${escapeHtml(variant.purchase_price)}</div>
                                <div><b>Venta</b><br>Bs ${escapeHtml(variant.sale_price)}</div>
                            </div>
                            <span style="display:inline-flex;margin-top:10px;border-radius:6px;padding:5px 9px;font-size:11px;font-weight:900;${statusClass}">${escapeHtml(status)}</span>
                        </div>
                    </div>

                    <div style="border:1px solid #FFE0C5;border-radius:8px;padding:10px;background:white">
                        <p style="margin:0 0 8px;font-size:12px;font-weight:900;color:#24B1B1">Inventario</p>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;line-height:1.35">
                            <span><b>Ubicacion:</b> ${escapeHtml(location)}</span>
                            <span><b>Ultimo movimiento:</b> ${escapeHtml(movementText)}</span>
                            <span><b>Resumen:</b> ${escapeHtml(variantText(variant))}</span>
                            <span><b>Observacion:</b> ${escapeHtml(variant.internal_observation)}</span>
                            <span><b>ID variante:</b> ${escapeHtml(variant.id)}</span>
                        </div>
                    </div>
                </div>
            `,
            width: 620,
            confirmButtonColor: '#24B1B1',
        });
    };

    const showMovementHistory = async ({ product, variant }) => {
        const variantMovements = await inventoryMovementService.history(variant.id);

        Swal.fire({
            title: 'Historial de movimientos',
            html: variantMovements.length
                ? `
                    <div style="text-align:left;font-size:12px;color:#112D4E">
                        <p style="margin:0 0 10px"><b>${escapeHtml(product.code)}</b> - ${escapeHtml(product.name)} - ${escapeHtml(variantText(variant))}</p>
                        ${variantMovements.map((movement) => `
                            <div style="border:1px solid #FFE0C5;border-radius:6px;padding:8px;margin-bottom:6px">
                                <b>${escapeHtml(formatDate(movement.movement_date))} | ${escapeHtml(movement.type)} | ${
                                    movement.type === 'Ajuste'
                                        ? `Stock corregido a ${movement.new_stock}`
                                        : `${movement.type === 'Entrada' ? '+' : '-'}${movement.quantity}`
                                }</b><br>
                                ${escapeHtml(movement.reason)} | ${escapeHtml(movement.responsible)}<br>
                                Ubicacion: ${escapeHtml(movement.location)}<br>
                                Stock: ${movement.previous_stock} -> ${movement.new_stock}
                                ${movement.invoice_number ? `<br>Nota: ${escapeHtml(movement.invoice_number)}` : ''}
                            </div>
                        `).join('')}
                    </div>
                `
                : 'Esta variante todavia no tiene movimientos registrados.',
            confirmButtonColor: '#24B1B1',
            width: 560,
        });
    };

    return (
        <div className="space-y-3 text-[#112D4E]">
            <section className="rounded-md border border-[#FFE0C5] bg-[#FFF0E4] px-3 py-2 shadow-sm">
                <h2 className="text-sm font-black text-[#112D4E]">Inventario</h2>
                <p className="text-[11px] font-semibold text-[#112D4E]/60">
                    Control de entradas, ajustes y stock actual.
                </p>
            </section>

            <section className="rounded-md border border-[#FFE0C5] bg-[#FFF0E4] p-2.5 shadow-sm">
                <div className="grid gap-2 lg:grid-cols-[1.3fr_0.95fr_0.95fr_0.95fr_auto_auto]">
                    <div className="relative">
                        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#112D4E]/35" />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            aria-label="Buscar producto"
                            placeholder="Buscar por codigo o producto..."
                            className={`${inputClass} pl-8`}
                        />
                    </div>
                    <FilterSelect
                        label="Todas las categorias"
                        options={categoryNames}
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                    />
                    <FilterSelect
                        label="Todos los estados"
                        options={['En stock', 'Stock bajo', 'Agotado']}
                        value={statusFilter}
                        onChange={setStatusFilter}
                    />
                    <FilterSelect
                        label="Todos los movimientos"
                        options={['Entrada', 'Ajuste', 'Salida manual', 'Salida por venta']}
                        value={movementFilter}
                        onChange={setMovementFilter}
                    />
                    <button
                        type="button"
                        onClick={() => setAdvancedFiltersOpen((open) => !open)}
                        className="inline-flex h-8 items-center justify-center rounded-md border border-[#24B1B1] bg-white px-3 text-[10px] font-black text-[#24B1B1] shadow-sm transition hover:bg-[#FFF8F2]"
                    >
                        {advancedFiltersOpen ? 'Ocultar filtros' : 'Mas filtros'}
                    </button>
                    <button
                        type="button"
                        onClick={clearFilters}
                        disabled={!hasActiveFilters}
                        className="inline-flex h-8 items-center justify-center rounded-md border border-[#FFE0C5] bg-white px-3 text-[10px] font-black text-[#112D4E]/70 shadow-sm transition hover:border-[#24B1B1] hover:text-[#24B1B1] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                        Limpiar filtros
                    </button>
                </div>

                {advancedFiltersOpen && (
                    <div className="mt-2 grid gap-2 border-t border-[#FFE0C5] pt-2 md:grid-cols-3 xl:grid-cols-6">
                        <FilterSelect
                            label="Seccion / Genero"
                            options={advancedFilterOptions.sections}
                            value={sectionFilter}
                            onChange={setSectionFilter}
                        />
                        <FilterSelect
                            label="Color"
                            options={advancedFilterOptions.colors}
                            value={colorFilter}
                            onChange={setColorFilter}
                        />
                        <FilterSelect
                            label="Talla / Numero"
                            options={advancedFilterOptions.sizes}
                            value={sizeFilter}
                            onChange={setSizeFilter}
                        />
                        <FilterSelect
                            label="Marca"
                            options={advancedFilterOptions.brands}
                            value={brandFilter}
                            onChange={setBrandFilter}
                        />
                        <FilterSelect
                            label="Material"
                            options={advancedFilterOptions.materials}
                            value={materialFilter}
                            onChange={setMaterialFilter}
                        />
                        <FilterSelect
                            label="Ubicacion"
                            options={advancedFilterOptions.locations}
                            value={locationFilter}
                            onChange={setLocationFilter}
                        />
                    </div>
                )}
            </section>

            <section className="card-hover overflow-hidden rounded-md border border-[#FFE0C5] bg-white shadow-sm">
                <div>
                    <table className="w-full table-fixed border-collapse text-left">
                        <thead className="bg-[#FFF0E4] text-[9px] font-black uppercase tracking-wide text-[#112D4E]">
                            <tr>
                                {[
                                    ['Imagen',             'w-10'],
                                    ['Codigo',             'w-[68px]'],
                                    ['Producto',           'w-[128px]'],
                                    ['Variante',           'w-[120px]'],
                                    ['Categoria',          'w-[68px]'],
                                    ['Stock',              'w-[52px] text-center'],
                                    ['Min',                'w-[48px] text-center'],
                                    ['Estado',             'w-[72px] text-center'],
                                    ['Ubicacion',          'w-[90px]'],
                                    ['Ultimo mov.',        'w-[108px]'],
                                    ['Acciones',           'w-[100px] text-center'],
                                ].map(([label, width]) => (
                                    <th key={label} className={`${width} px-2 py-2`}>
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="table-animated divide-y divide-[#FFE0C5] text-[10px]">
                            {loading || filteredRows.length === 0 ? (
                                <tr>
                                    <td colSpan="11" className="px-4 py-10">
                                        {loading ? (
                                            <p className="text-center text-sm text-[#112D4E]/50">Cargando inventario...</p>
                                        ) : (
                                            <div className="empty-state-enter flex flex-col items-center gap-2 text-center">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0E4]">
                                                    <Package size={22} strokeWidth={1.7} className="text-[#24B1B1]/50" />
                                                </div>
                                                <p className="text-sm font-bold text-[#112D4E]/45">No hay variantes para mostrar.</p>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                filteredRows.map((item) => {
                                    const { product, variant, minStock, status, location, movementText } = item;

                                    return (
                                    <tr key={variant.id} className="bg-white transition hover:bg-[#FFF8F2]">
                                        <td className="px-2 py-2">
                                            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md border border-[#FFE0C5] bg-[#FFE0C5] text-[#24B1B1] shadow-sm">
                                                {variant.image_url || product.image_url ? (
                                                    <img
                                                        src={variant.image_url || product.image_url}
                                                        alt=""
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <Shirt size={17} />
                                                )}
                                            </div>
                                        </td>
                                        <td className="overflow-hidden px-2 py-2 font-semibold text-[#112D4E]/75"><div className="truncate">{product.code}</div></td>
                                        <td className="overflow-hidden px-2 py-2 font-black leading-tight"><div className="truncate">{product.name}</div></td>
                                        <td className="overflow-hidden px-2 py-2 leading-tight text-[#112D4E]/70"><div className="truncate" title={variantText(variant)}>{variantText(variant)}</div></td>
                                        <td className="overflow-hidden px-2 py-2 text-[#112D4E]/70"><div className="truncate">{product.category?.nombre || '-'}</div></td>
                                        <td className="px-2 py-2 text-center font-black">{variant.stock}</td>
                                        <td className="px-2 py-2 text-center font-black text-[#112D4E]/60">{minStock}</td>
                                        <td className="px-2 py-2 text-center">
                                            <StatusBadge status={status} />
                                        </td>
                                        <td className="overflow-hidden px-2 py-2 leading-tight text-[#112D4E]/70"><div className="truncate" title={location || '-'}>{location || '-'}</div></td>
                                        <td className="overflow-hidden px-2 py-2 leading-tight text-[#112D4E]/70"><div className="truncate" title={movementText || '-'}>{movementText || '-'}</div></td>
                                        <td className="px-2 py-2">
                                            <div className="flex justify-center gap-1.5">
                                                <div className="tooltip-wrap" data-tooltip="Ver">
                                                    <button
                                                        type="button"
                                                        onClick={() => showVariantDetail({ product, variant, minStock, status, location, movementText })}
                                                        className="btn-lift flex h-6 w-6 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] hover:border-[#24B1B1] hover:bg-[#FFF8F2]"
                                                    >
                                                        <Eye size={12} />
                                                    </button>
                                                </div>
                                                <div className="tooltip-wrap" data-tooltip="Editar">
                                                    <button
                                                        type="button"
                                                        onClick={() => openInventoryEditModal(item)}
                                                        className="btn-lift flex h-6 w-6 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] hover:border-[#24B1B1] hover:bg-[#FFF8F2]"
                                                    >
                                                        <Edit3 size={12} />
                                                    </button>
                                                </div>
                                                <div className="tooltip-wrap" data-tooltip="Movimiento">
                                                    <button
                                                        type="button"
                                                        onClick={() => openMovementModal(variant.id)}
                                                        className="btn-lift flex h-6 w-6 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] hover:border-[#24B1B1] hover:bg-[#FFF8F2]"
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>
                                                <div className="tooltip-wrap" data-tooltip="Historial">
                                                    <button
                                                        type="button"
                                                        onClick={() => showMovementHistory({ product, variant })}
                                                        className="btn-lift flex h-6 w-6 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] hover:border-[#24B1B1] hover:bg-[#FFF8F2]"
                                                    >
                                                        <ClipboardList size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-2 border-t border-[#FFE0C5] bg-white px-3 py-2 text-[11px] text-[#112D4E]/60 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        {pagination.total > 0
                            ? `Mostrando ${pagination.from}-${pagination.to} de ${pagination.total} variantes con stock actual`
                            : 'Mostrando 0 variantes con stock actual'}
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={loading || pagination.current_page <= 1}
                            onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] transition hover:border-[#24B1B1] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={15} />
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
                            <ChevronRight size={15} />
                        </button>
                    </div>
                </div>
            </section>

            {modalOpen && (
                <MovementModal
                    variants={variantRows}
                    locations={locations}
                    initialVariantId={initialVariantId}
                    onClose={() => {
                        setModalOpen(false);
                        setInitialVariantId('');
                    }}
                    onSaved={handleSavedMovement}
                />
            )}

            {editingInventoryItem && (
                <InventoryEditModal
                    item={editingInventoryItem}
                    locations={locations}
                    onClose={() => setEditingInventoryItem(null)}
                    onSaved={handleSavedInventoryControl}
                />
            )}
        </div>
    );
}
