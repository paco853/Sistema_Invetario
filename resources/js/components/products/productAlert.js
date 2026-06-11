import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import { productCatalogService } from '../../services/productCatalogService';

const icons = {
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    dollar: '<path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7H14.5a3.5 3.5 0 0 1 0 7H6"/>',
    image: '<path d="M16 5h6"/><path d="M19 2v6"/><path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/><circle cx="9" cy="9" r="2"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 0 0 0 20h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h3a7 7 0 0 0 0-14Z"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    ruler: '<path d="M21.3 15.3 15.3 21.3a2.4 2.4 0 0 1-3.4 0L2.7 12.1a2.4 2.4 0 0 1 0-3.4l6-6a2.4 2.4 0 0 1 3.4 0l9.2 9.2a2.4 2.4 0 0 1 0 3.4Z"/><path d="m14.5 6.5-2 2"/><path d="m17.5 9.5-2 2"/><path d="m8.5 12.5-2 2"/>',
    stock: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="M3.3 7 12 12l8.7-5"/><path d="M12 22V12"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><path d="M7.5 7.5h.01"/>',
    pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
};

const managedData = {
    Marcas: [],
    Materiales: [],
    Colores: [],
    Tallas: [],
    Medidas: [],
    Numeros: [],
    Secciones: [],
    Ubicaciones: [],
};

const managedLabels = {
    Marcas: { name: 'marca', article: 'Nueva' },
    Materiales: { name: 'material', article: 'Nuevo' },
    Colores: { name: 'color', article: 'Nuevo' },
    Tallas: { name: 'talla', article: 'Nueva' },
    Medidas: { name: 'medida', article: 'Nueva' },
    Numeros: { name: 'numero', article: 'Nuevo' },
    Secciones: { name: 'seccion', article: 'Nueva' },
    Ubicaciones: { name: 'ubicacion', article: 'Nueva' },
};

const inputClass =
    'h-7 w-full rounded-md border border-[#FFE0C5] bg-white py-0 pl-7 pr-2 text-[11px] font-semibold text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/40 focus:border-[#007979] focus:ring-2 focus:ring-[#FFE0C5]/80';

const maxImageSize = 5 * 1024 * 1024;

const formatFileSize = (size) => `${(size / (1024 * 1024)).toFixed(2)} MB`;
const toUpperText = (value) => String(value ?? '').toLocaleUpperCase('es-BO');

const imageErrorMessage = (file, label) => {
    if (!file) return '';
    if (!file.type.startsWith('image/')) return `${label} debe ser una imagen valida.`;
    if (file.size > maxImageSize) {
        return `${label} pesa ${formatFileSize(file.size)}. El maximo permitido es 5 MB.`;
    }
    return '';
};

const icon = (name, className = 'h-3.5 w-3.5') => `
    <svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        ${icons[name]}
    </svg>
`;

const field = ({ id, label, placeholder, type = 'text', iconName = 'tag', value = '' }) => `
    <div>
        <label class="mb-0.5 block text-[10px] font-black text-[#112D4E]" for="${id}">${label}</label>
        <div class="relative">
            <span class="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[#007979]/75">
                ${icon(iconName, 'h-3 w-3')}
            </span>
            <input id="${id}" type="${type}" class="${inputClass}" placeholder="${placeholder}" value="${value ?? ''}" />
        </div>
    </div>
`;

const selectField = ({ id, label, options, iconName = 'list', value = '' }) => `
    <div>
        <label class="mb-0.5 block text-[10px] font-black text-[#112D4E]" for="${id}">${label}</label>
        <div class="relative">
            <span class="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[#007979]/75">
                ${icon(iconName, 'h-3 w-3')}
            </span>
            <select id="${id}" class="${inputClass}">
                ${options.map((option) => `<option value="${option.value}" ${String(option.value) === String(value) ? 'selected' : ''}>${option.label}</option>`).join('')}
            </select>
        </div>
    </div>
`;

const optionsFromItems = (items, placeholder) => [
    { value: '', label: placeholder },
    ...items.map((item) => ({ value: item.name, label: item.name })),
];

const categoryOptions = (categories, selectedId = '') => [
    { value: '', label: 'Selecciona una categoria' },
    ...categories.map((category) => ({ value: category.id, label: category.nombre })),
].map((option) => ({ ...option, selected: String(option.value) === String(selectedId) }));

const normalizeCodeText = (value) =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]/g, '')
        .toUpperCase();

const buildProductCode = (category, products = []) => {
    const prefix = normalizeCodeText(category?.nombre ?? '').slice(0, 3).padEnd(3, 'X');
    const nextNumber = products
        .map((product) => product.code)
        .filter((code) => code?.startsWith(`${prefix}-`))
        .map((code) => Number(code.split('-')[1]))
        .filter((number) => Number.isFinite(number))
        .reduce((max, number) => Math.max(max, number), 0) + 1;

    return `${prefix}-${String(nextNumber).padStart(3, '0')}`;
};

const getVariantCatalog = (category, catalogData) => {
    const main = category?.campo_principal_variante;

    if (main === 'Talla') return catalogData.Tallas ?? [];
    if (main === 'Medida') return catalogData.Medidas ?? [];
    if (main === 'Numero') return catalogData.Numeros ?? [];
    if (main === 'Talla / Medida') return [...(catalogData.Tallas ?? []), ...(catalogData.Medidas ?? [])];
    if (main === 'Unico') return [{ id: 'unico', name: 'Unico' }];

    return [];
};

const variantLabel = (category) => {
    const main = category?.campo_principal_variante;
    if (main === 'Numero') return 'Numero';
    if (main === 'Medida') return 'Medida';
    if (main === 'Talla / Medida') return 'Talla / Medida';
    return 'Talla';
};

const renderVariantHeader = (category) => `
    <tr>
        <th class="w-11 whitespace-nowrap px-1.5 py-1">Img.</th>
        ${category?.usa_marca ? '<th class="w-20 whitespace-normal px-1.5 py-1 leading-tight">Marca</th>' : ''}
        ${category?.usa_material ? '<th class="w-20 whitespace-normal px-1.5 py-1 leading-tight">Material</th>' : ''}
        ${category?.usa_seccion ? '<th class="w-20 whitespace-normal px-1.5 py-1 leading-tight">Seccion</th>' : ''}
        ${category?.usa_color ? '<th class="w-18 whitespace-normal px-1.5 py-1 leading-tight">Color</th>' : ''}
        <th class="w-18 whitespace-normal px-1.5 py-1 leading-tight">${variantLabel(category)}</th>
        <th class="w-12 whitespace-nowrap px-1.5 py-1">Stock</th>
        <th class="w-16 whitespace-nowrap px-1.5 py-1">Compra</th>
        <th class="w-16 whitespace-nowrap px-1.5 py-1">Venta</th>
        <th class="w-14 whitespace-nowrap px-1.5 py-1 text-right">Accion</th>
    </tr>
`;

const renderVariantRow = (variant, category) => `
    <tr class="border-b border-[#FFE0C5] last:border-b-0">
        <td class="px-1.5 py-1 align-top">
            <div class="flex h-6 w-6 items-center justify-center overflow-hidden rounded-md border border-[#FFE0C5] bg-[#FFF8F2] text-[#007979]">
                ${variant.image_url || variant.image_preview
                    ? `<img src="${variant.image_preview || variant.image_url}" alt="" class="h-full w-full object-cover" />`
                    : icon('image', 'h-3 w-3')}
            </div>
        </td>
        ${category?.usa_marca ? `<td class="whitespace-normal break-words px-1.5 py-1 align-top text-[9px] font-semibold leading-tight">${variant.brand || '-'}</td>` : ''}
        ${category?.usa_material ? `<td class="whitespace-normal break-words px-1.5 py-1 align-top text-[9px] font-semibold leading-tight">${variant.material || '-'}</td>` : ''}
        ${category?.usa_seccion ? `<td class="whitespace-normal break-words px-1.5 py-1 align-top text-[9px] font-semibold leading-tight">${variant.section || '-'}</td>` : ''}
        ${category?.usa_color ? `<td class="whitespace-normal break-words px-1.5 py-1 align-top text-[9px] font-semibold leading-tight">${variant.color || '-'}</td>` : ''}
        <td class="whitespace-normal break-words px-1.5 py-1 align-top text-[9px] font-semibold leading-tight">${variant.variant_value}</td>
        <td class="whitespace-nowrap px-1.5 py-1 align-top text-[9px] font-semibold">${variant.stock}</td>
        <td class="whitespace-nowrap px-1.5 py-1 align-top text-[9px] font-semibold">Bs ${variant.purchase_price}</td>
        <td class="whitespace-nowrap px-1.5 py-1 align-top text-[9px] font-semibold">Bs ${variant.sale_price}</td>
        <td class="whitespace-nowrap px-1.5 py-1 text-right align-top">
            <button type="button" class="product-variant-edit mr-0.5 inline-flex h-5 w-5 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#007979] transition hover:border-[#007979]" aria-label="Editar variante">
                ${icon('pencil', 'h-2.5 w-2.5')}
            </button>
            <button type="button" class="product-variant-remove inline-flex h-5 w-5 items-center justify-center rounded-md border border-red-100 bg-white text-red-600 transition hover:bg-red-50" aria-label="Quitar variante">
                ${icon('trash', 'h-2.5 w-2.5')}
            </button>
        </td>
    </tr>
`;

export async function showManageProductDataAlert(type = 'Marcas', initialCatalogData = {}) {
    let changed = false;
    const catalogData = { ...managedData, ...initialCatalogData };

    await Swal.fire({
        title: '',
        html: `
            <div class="text-left text-[#112D4E]">
                <div class="mb-1.5 flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <span class="text-[#007979]">${icon('list')}</span>
                        <h2 class="text-sm font-black">Gestionar datos</h2>
                    </div>
                    <button id="manage-close" type="button" class="flex h-6 w-6 items-center justify-center rounded-md text-xs font-black text-[#112D4E]/55 transition hover:bg-[#FFF8F2]">x</button>
                </div>

                <div id="manage-tabs" class="mb-1.5 flex flex-wrap gap-1 border-b border-[#FFE0C5] text-[10px] font-black">
                    ${Object.keys(catalogData).map((name) => `
                        <button type="button" data-manage-tab="${name}" class="manage-tab rounded-t px-2 py-1 text-[#112D4E]/55 transition hover:text-[#007979]">${name}</button>
                    `).join('')}
                </div>

                <div class="grid items-stretch gap-2 md:grid-cols-[1fr_180px]">
                    <div class="flex min-h-[272px] flex-col overflow-hidden rounded-md border border-[#FFE0C5]">
                        <table class="w-full border-collapse text-left">
                            <thead class="bg-[#FFF8F2] text-[10px] font-black uppercase text-[#112D4E]">
                                <tr><th class="px-2 py-1">Nombre</th><th class="px-2 py-1 text-right">Accion</th></tr>
                            </thead>
                            <tbody id="manage-table-body"></tbody>
                        </table>
                        <div
                            id="manage-pagination"
                            class="mt-auto flex min-h-[42px] items-center justify-end gap-1.5 border-t border-[#FFE0C5] bg-white px-2 py-1.5"
                        ></div>
                    </div>
                    <div class="rounded-md border border-[#FFE0C5] bg-white p-2 shadow-sm">
                        <div class="mb-1.5 border-b border-[#FFE0C5] pb-1.5">
                            <h3 id="manage-form-title" class="text-xs font-black">Nuevo dato</h3>
                            <p id="manage-form-help" class="text-[10px] font-semibold text-[#112D4E]/50">Agrega un registro para el catalogo.</p>
                        </div>
                        <div id="manage-form-field"></div>
                        <button id="manage-save" type="button" class="mt-2 h-7 w-full rounded-md bg-[#007979] text-[11px] font-black text-white shadow-sm transition hover:bg-[#005e5e]">Guardar</button>
                        <button id="manage-cancel" type="button" class="mt-1 h-7 w-full rounded-md border border-[#FFE0C5] bg-white text-[11px] font-black text-[#112D4E]/75 transition hover:bg-[#FFF8F2]">Cancelar</button>
                    </div>
                </div>
            </div>
        `,
        showConfirmButton: false,
        width: 570,
        customClass: {
            popup: 'rounded-lg border-t-4 border-[#007979] p-0',
            htmlContainer: 'm-0 px-3 pb-2.5 pt-2',
        },
        didOpen: () => {
            const tabs = document.querySelectorAll('.manage-tab');
            const tableBody = document.getElementById('manage-table-body');
            const pagination = document.getElementById('manage-pagination');
            const formTitle = document.getElementById('manage-form-title');
            const formHelp = document.getElementById('manage-form-help');
            const formField = document.getElementById('manage-form-field');
            let currentType = type;
            const rowsPerPage = 5;
            const pagesByType = {};
            const saveCurrentCatalogItem = async () => {
                const input = document.getElementById('manage-name');
                const name = toUpperText(input?.value).trim();
                if (!name) {
                    input?.focus();
                    return;
                }
                input.value = name;
                try {
                    const created = await productCatalogService.create({ type: currentType, name });
                    changed = true;
                    catalogData[currentType] = [...(catalogData[currentType] ?? []), created].sort((a, b) => a.name.localeCompare(b.name));
                    input.value = '';
                    input.focus();
                    renderRows(currentType);
                } catch (error) {
                    Swal.showValidationMessage(
                        error.response?.data?.errors?.name?.[0]
                            || error.response?.data?.message
                            || 'No se pudo guardar el dato.'
                    );
                }
            };

            const singularOf = (name) => managedLabels[name] ?? { name: name.toLowerCase(), article: 'Nuevo' };
            const renderRows = (name) => {
                const items = catalogData[name] ?? [];
                const totalPages = Math.max(1, Math.ceil(items.length / rowsPerPage));
                const currentPage = Math.min(pagesByType[name] ?? 1, totalPages);
                const pageItems = items.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
                pagesByType[name] = currentPage;

                tableBody.innerHTML = items.length === 0
                    ? `<tr class="border-t border-[#FFE0C5]"><td colspan="2" class="px-2 py-7 text-center text-[11px] font-semibold text-[#112D4E]/55">No hay datos registrados.</td></tr>`
                    : pageItems.map((item) => `
                        <tr class="border-t border-[#FFE0C5]">
                            <td class="px-2 py-1 text-[11px] font-semibold">${item.name}</td>
                            <td class="px-2 py-1 text-right">
                                <button type="button" data-catalog-delete="${item.id}" class="inline-flex h-6.5 w-6.5 items-center justify-center rounded-md border border-red-100 bg-white text-red-600 transition hover:bg-red-50" aria-label="Eliminar ${item.name}">
                                    ${icon('trash', 'h-3 w-3')}
                                </button>
                            </td>
                        </tr>
                    `).join('');

                if (items.length > rowsPerPage) {
                    pagination.className = 'mt-auto flex min-h-[42px] items-center justify-end gap-1.5 border-t border-[#FFE0C5] bg-white px-2 py-1.5';
                    pagination.innerHTML = `
                        <button
                            type="button"
                            id="manage-page-prev"
                            class="flex h-7 w-7 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#007979] transition hover:border-[#007979] disabled:opacity-40"
                            ${currentPage === 1 ? 'disabled' : ''}
                        >
                            &lt;
                        </button>
                        <button
                            type="button"
                            class="h-7 w-7 rounded-md border border-[#007979] bg-[#007979] text-xs font-black text-white"
                        >
                            ${currentPage}
                        </button>
                        <button
                            type="button"
                            id="manage-page-next"
                            class="flex h-7 w-7 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#007979] transition hover:border-[#007979] disabled:opacity-40"
                            ${currentPage === totalPages ? 'disabled' : ''}
                        >
                            &gt;
                        </button>
                    `;
                    document.getElementById('manage-page-prev')?.addEventListener('click', () => {
                        pagesByType[name] = Math.max(1, currentPage - 1);
                        renderRows(name);
                    });
                    document.getElementById('manage-page-next')?.addEventListener('click', () => {
                        pagesByType[name] = Math.min(totalPages, currentPage + 1);
                        renderRows(name);
                    });
                } else {
                    pagination.className = 'mt-auto flex min-h-[42px] items-center justify-end gap-1.5 border-t border-[#FFE0C5] bg-white px-2 py-1.5';
                    pagination.innerHTML = '';
                }

                tableBody.querySelectorAll('[data-catalog-delete]').forEach((button) => {
                    button.addEventListener('click', async () => {
                        await productCatalogService.remove(button.dataset.catalogDelete);
                        changed = true;
                        catalogData[name] = catalogData[name].filter((item) => String(item.id) !== String(button.dataset.catalogDelete));
                        renderRows(name);
                    });
                });
            };
            const renderTab = (name) => {
                const singular = singularOf(name);
                currentType = name;
                Swal.resetValidationMessage();
                tabs.forEach((tab) => {
                    const active = tab.dataset.manageTab === name;
                    tab.className = active
                        ? 'manage-tab rounded-t border-b-2 border-[#007979] px-2 py-1 text-[#007979]'
                        : 'manage-tab rounded-t px-2 py-1 text-[#112D4E]/55 transition hover:text-[#007979]';
                });
                formTitle.textContent = `${singular.article} ${singular.name}`;
                formHelp.textContent = `Registra ${singular.article.toLowerCase()} ${singular.name} para usarla en productos.`;
                formField.innerHTML = field({ id: 'manage-name', label: `Nombre de ${singular.name}`, placeholder: `Ingresa ${singular.name}` });
                const input = document.getElementById('manage-name');
                input?.addEventListener('input', () => {
                    const cursorStart = input.selectionStart;
                    const cursorEnd = input.selectionEnd;
                    input.value = toUpperText(input.value);
                    input.setSelectionRange(cursorStart, cursorEnd);
                    Swal.resetValidationMessage();
                });
                input?.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        saveCurrentCatalogItem();
                    }
                });
                renderRows(name);
            };

            tabs.forEach((tab) => tab.addEventListener('click', () => renderTab(tab.dataset.manageTab)));
            document.getElementById('manage-close')?.addEventListener('click', () => Swal.close());
            document.getElementById('manage-cancel')?.addEventListener('click', () => {
                Swal.close();
            });
            document.getElementById('manage-save')?.addEventListener('click', async () => {
                saveCurrentCatalogItem();
            });
            renderTab(type);
        },
    });

    return { changed, catalogData };
}

export function showCreateProductAlert({ categories = [], catalogData = {}, products = [], product = null } = {}) {
    const initialCategoryId = product?.category_id ?? product?.category?.id ?? '';
    const initialCategory = categories.find((category) => String(category.id) === String(initialCategoryId)) ?? null;
    const variants = (product?.variants ?? []).map((variant) => ({
        brand: variant.brand ?? product?.brand ?? '',
        material: variant.material ?? product?.material ?? '',
        section: variant.section ?? '',
        color: variant.color ?? '',
        variant_type: variant.variant_type ?? initialCategory?.campo_principal_variante ?? 'Talla',
        variant_value: variant.variant_value ?? 'Unico',
        stock: variant.stock ?? 0,
        purchase_price: variant.purchase_price ?? 0,
        sale_price: variant.sale_price ?? 0,
        image_path: variant.image_path ?? '',
        image_url: variant.image_url ?? '',
        image: null,
        image_preview: variant.image_url ?? '',
    }));

    return Swal.fire({
        title: '',
        html: `
            <div class="text-left text-[#112D4E]">
                <div class="mb-1.5 flex items-center justify-between rounded-md border border-[#FFE0C5] bg-[#FFF8F2] px-2 py-1.5 shadow-sm">
                    <div class="flex items-center gap-2.5">
                        <div class="flex h-7 w-7 items-center justify-center rounded-md bg-[#007979] text-white shadow-sm ring-2 ring-white">${icon('box', 'h-3 w-3')}</div>
                        <div>
                            <h2 class="text-[15px] font-black leading-tight text-[#112D4E]">${product ? 'Editar producto' : 'Nuevo producto'}</h2>
                            <p class="text-[10px] leading-tight text-[#112D4E]/60">La categoria controla los campos y variantes.</p>
                        </div>
                    </div>
                    <button id="product-close-main" type="button" class="flex h-6 w-6 items-center justify-center rounded-full text-[13px] font-black leading-none text-[#112D4E]/45 transition hover:bg-white hover:text-[#112D4E]">x</button>
                </div>

                <section class="rounded-md border border-[#FFE0C5] bg-[#FCFCFD] p-1.5 shadow-sm">
                    <div class="mb-1 flex items-center gap-1.5 rounded bg-white px-1.5 py-0.5 text-[11px] font-black text-[#112D4E]">
                        <span class="text-[#007979]">${icon('clipboard')}</span> 1. Datos del producto
                    </div>
                    <div id="product-general-fields" class="grid grid-cols-1 gap-1 sm:grid-cols-2"></div>
                    <div class="mt-1">
                        <label class="mb-0.5 block text-[10px] font-black text-[#112D4E]" for="product-description">Descripcion</label>
                        <textarea id="product-description" class="min-h-8 w-full resize-none rounded-md border border-[#FFE0C5] bg-white px-2 py-1 text-[11px] font-semibold text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/40 focus:border-[#007979] focus:ring-2 focus:ring-[#FFE0C5]/80" placeholder="Descripcion del producto">${product?.description ?? ''}</textarea>
                    </div>
                </section>

                <section class="mt-1 rounded-md border border-[#FFE0C5] bg-[#FCFCFD] p-1.5 shadow-sm">
                    <div class="mb-1 flex items-center gap-1.5 rounded bg-white px-1.5 py-0.5 text-xs font-black text-[#112D4E]">
                        <span class="text-[#007979]">${icon('list')}</span> 2. Variantes del producto
                    </div>
                    <div class="overflow-x-auto rounded-md border border-[#FFE0C5] bg-white">
                        <table class="min-w-[560px] w-full table-fixed border-collapse text-left">
                            <thead id="product-variants-head" class="bg-[#FFF8F2] text-[9px] font-black uppercase tracking-wide text-[#112D4E]"></thead>
                            <tbody id="product-variants-body"></tbody>
                        </table>
                    </div>
                    <button id="product-open-variant" type="button" class="mt-1.5 flex h-7 items-center justify-center gap-1.5 rounded-md border border-[#007979] bg-[#FFF8F2] px-2 text-[11px] font-black text-[#007979] transition hover:bg-[#FFE0C5]">
                        ${icon('plus')} Agregar variante
                    </button>
                </section>

                <aside id="product-variant-panel" class="fixed left-[calc(50%+390px)] top-[56px] z-[9999] hidden w-56 rounded-lg border-t-4 border-[#007979] bg-white p-2.5 text-left shadow-2xl">
                    <div class="mb-2 flex items-start justify-between gap-2">
                        <div>
                            <h3 class="text-xs font-black text-[#112D4E]">Agregar variante</h3>
                            <p class="text-[10px] leading-tight text-[#112D4E]/60">Segun la categoria elegida.</p>
                        </div>
                        <button id="product-close-variant" type="button" class="flex h-6 w-6 items-center justify-center rounded-md bg-[#FFF8F2] text-xs font-black text-[#112D4E] transition hover:bg-[#FFE0C5]">x</button>
                    </div>
                    <div id="variant-fields" class="space-y-1.5"></div>
                    <button id="product-add-variant" type="button" class="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-[#007979] text-xs font-black text-white transition hover:bg-[#005e5e]">
                        ${icon('plus')} Agregar
                    </button>
                </aside>
            </div>
        `,
        showCancelButton: true,
        showCloseButton: false,
        confirmButtonText: product ? 'Actualizar producto' : 'Guardar producto',
        cancelButtonText: 'Cancelar',
        buttonsStyling: false,
        width: 740,
        focusConfirm: false,
        customClass: {
            popup: 'rounded-lg border-t-4 border-[#007979] p-0',
            htmlContainer: 'm-0 px-2 pb-0 pt-2',
            actions: 'mt-1 flex items-center justify-end gap-2 px-2 pb-2',
            confirmButton: 'inline-flex h-8 items-center justify-center rounded-md bg-[#007979] px-4 text-[11px] font-black text-white shadow-sm transition hover:bg-[#005e5e]',
            cancelButton: 'inline-flex h-8 items-center justify-center rounded-md bg-slate-100 px-4 text-[11px] font-black text-[#112D4E] transition hover:bg-slate-200',
        },
        didOpen: () => {
            let selectedCategory = initialCategory;
            const generalFields = document.getElementById('product-general-fields');
            const variantFields = document.getElementById('variant-fields');
            const variantPanel = document.getElementById('product-variant-panel');
            const variantsBody = document.getElementById('product-variants-body');
            const variantsHead = document.getElementById('product-variants-head');
            let editingVariantIndex = null;
            let editingVariantSnapshot = null;
            const productMetaValues = {
                brand: product?.brand ?? '',
                material: product?.material ?? '',
            };
            const syncSelectedCategory = () => {
                const categoryId = document.getElementById('product-category')?.value;
                selectedCategory = categories.find((category) => String(category.id) === String(categoryId)) ?? null;
                return selectedCategory;
            };

            const selectedValue = (id) => document.getElementById(id)?.value ?? '';
            const comparableVariant = (variant) => ({
                imageName: variant?.image?.name ?? '',
                imageSize: variant?.image?.size ?? '',
                imagePath: variant?.image_path ?? '',
                imageUrl: variant?.image_url ?? '',
                section: variant?.section ?? '',
                color: variant?.color ?? '',
                variantType: variant?.variant_type ?? '',
                variantValue: variant?.variant_value ?? '',
                stock: Number(variant?.stock ?? 0),
                purchasePrice: Number(variant?.purchase_price ?? 0),
                salePrice: Number(variant?.sale_price ?? 0),
            });
            const renderGeneralFields = () => {
                const codeValue = product?.code ?? (selectedCategory ? buildProductCode(selectedCategory, products) : '');
                generalFields.innerHTML = `
                    ${field({ id: 'product-code', label: 'Codigo del producto *', placeholder: 'Codigo del producto', iconName: 'code', value: codeValue })}
                    ${field({ id: 'product-name', label: 'Nombre del producto *', placeholder: 'Nombre del producto', iconName: 'tag', value: product?.name ?? '' })}
                    ${selectField({ id: 'product-category', label: 'Categoria *', options: categoryOptions(categories, selectedCategory?.id ?? ''), iconName: 'list', value: selectedCategory?.id ?? '' })}
                    ${field({ id: 'product-min-stock', label: 'Stock minimo', placeholder: 'Stock minimo', type: 'number', iconName: 'stock', value: product?.min_stock ?? 0 })}
                    <div>
                        <label class="mb-0.5 block text-[10px] font-black text-[#112D4E]" for="product-image">Imagen del producto</label>
                        <label for="product-image" class="group grid h-8 cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1.5 rounded-md border border-dashed border-[#007979]/55 bg-white px-2 text-left transition hover:border-[#007979] hover:bg-[#FFF8F2]">
                            <span class="flex h-5 w-5 items-center justify-center rounded bg-[#FFE0C5] text-[#007979]">${icon('image')}</span>
                            <span id="product-image-label" class="min-w-0 truncate text-[11px] font-black text-[#112D4E]/75">${product?.image_path ? 'Cambiar imagen' : 'Seleccionar imagen'}</span>
                            <span class="max-w-[70px] text-right text-[9px] leading-tight text-[#112D4E]/45">Imagen<br />max. 5MB</span>
                        </label>
                        <input id="product-image" type="file" accept="image/*" class="hidden" />
                    </div>
                `;

                document.getElementById('product-name')?.addEventListener('input', (event) => {
                    event.target.value = event.target.value.toUpperCase();
                });
                document.getElementById('product-category')?.addEventListener('change', (event) => {
                    selectedCategory = categories.find((category) => String(category.id) === String(event.target.value)) ?? null;
                    Swal.resetValidationMessage();
                    variants.length = 0;
                    renderGeneralFields();
                    renderVariantFields();
                    renderVariants();
                });
                document.getElementById('product-image')?.addEventListener('change', (event) => {
                    const [file] = event.target.files;
                    const label = document.getElementById('product-image-label');
                    const errorMessage = imageErrorMessage(file, 'La imagen del producto');
                    if (errorMessage) {
                        Swal.showValidationMessage(errorMessage);
                        event.target.value = '';
                        if (label) label.textContent = 'Seleccionar imagen';
                        return;
                    }
                    Swal.resetValidationMessage();
                    if (label) {
                        label.textContent = file
                            ? `${file.name} (${formatFileSize(file.size)})`
                            : 'Seleccionar imagen';
                    }
                });
            };
            const renderVariantFields = (variant = null) => {
                const variantOptions = selectedCategory?.campo_principal_variante === 'Unico'
                    ? [{ value: 'Unico', label: 'Unico' }]
                    : optionsFromItems(getVariantCatalog(selectedCategory, catalogData), `Selecciona ${variantLabel(selectedCategory).toLowerCase()}`);

                variantFields.innerHTML = `
                    ${selectedCategory?.usa_marca ? selectField({ id: 'product-brand', label: 'Marca *', options: optionsFromItems(catalogData.Marcas ?? [], 'Selecciona una marca'), iconName: 'tag', value: productMetaValues.brand }) : ''}
                    ${selectedCategory?.usa_material ? selectField({ id: 'product-material', label: 'Material *', options: optionsFromItems(catalogData.Materiales ?? [], 'Selecciona un material'), iconName: 'layers', value: productMetaValues.material }) : ''}
                    ${selectedCategory?.usa_seccion ? selectField({ id: 'variant-section', label: 'Seccion *', options: optionsFromItems(catalogData.Secciones ?? [], 'Selecciona una seccion'), iconName: 'list', value: variant?.section ?? '' }) : ''}
                    ${selectedCategory?.usa_color ? selectField({ id: 'variant-color', label: 'Color *', options: optionsFromItems(catalogData.Colores ?? [], 'Selecciona un color'), iconName: 'palette', value: variant?.color ?? '' }) : ''}
                    ${selectField({ id: 'variant-value', label: `${variantLabel(selectedCategory)} *`, options: variantOptions, iconName: 'ruler', value: selectedCategory?.campo_principal_variante === 'Unico' ? 'Unico' : variant?.variant_value ?? '' })}
                    ${field({ id: 'variant-stock', label: 'Stock actual *', placeholder: 'Stock actual', type: 'number', iconName: 'stock', value: variant?.stock ?? '' })}
                    ${field({ id: 'variant-purchase', label: 'Precio compra *', placeholder: 'Precio compra', type: 'number', iconName: 'dollar', value: variant?.purchase_price ?? '' })}
                    ${field({ id: 'variant-sale', label: 'Precio venta *', placeholder: 'Precio venta', type: 'number', iconName: 'dollar', value: variant?.sale_price ?? '' })}
                    <div>
                        <label class="mb-0.5 block text-[10px] font-black text-[#112D4E]" for="variant-image">Imagen de variante</label>
                        <label for="variant-image" class="grid h-8 cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-1.5 rounded-md border border-dashed border-[#007979]/55 bg-white px-2 transition hover:bg-[#FFF8F2]">
                            <span class="flex h-5 w-5 items-center justify-center rounded bg-[#FFE0C5] text-[#007979]">${icon('image')}</span>
                            <span id="variant-image-label" class="truncate text-[10px] font-black text-[#112D4E]/70">${variant?.image_preview || variant?.image_url ? 'Cambiar imagen' : 'Seleccionar imagen'}</span>
                        </label>
                        <input id="variant-image" type="file" accept="image/*" class="hidden" />
                    </div>
                `;
                document.getElementById('product-brand')?.addEventListener('change', (event) => {
                    productMetaValues.brand = event.target.value;
                });
                document.getElementById('product-material')?.addEventListener('change', (event) => {
                    productMetaValues.material = event.target.value;
                });
                document.getElementById('variant-image')?.addEventListener('change', (event) => {
                    const [file] = event.target.files;
                    const label = document.getElementById('variant-image-label');
                    const errorMessage = imageErrorMessage(file, 'La imagen de la variante');
                    if (errorMessage) {
                        Swal.showValidationMessage(errorMessage);
                        event.target.value = '';
                        if (label) label.textContent = 'Seleccionar imagen';
                        return;
                    }
                    Swal.resetValidationMessage();
                    if (label) {
                        label.textContent = file
                            ? `${file.name} (${formatFileSize(file.size)})`
                            : 'Seleccionar imagen';
                    }
                });
                document.getElementById('product-add-variant').innerHTML = editingVariantIndex === null
                    ? `${icon('plus')} Agregar`
                    : 'Actualizar';
            };
            const renderVariants = () => {
                const emptyColspan = 6
                    + (selectedCategory?.usa_marca ? 1 : 0)
                    + (selectedCategory?.usa_material ? 1 : 0)
                    + (selectedCategory?.usa_seccion ? 1 : 0)
                    + (selectedCategory?.usa_color ? 1 : 0);
                variantsHead.innerHTML = renderVariantHeader(selectedCategory);
                variantsBody.innerHTML = variants.length === 0
                    ? `<tr><td colspan="${emptyColspan}" class="px-3 py-8 text-center text-[11px] font-semibold text-[#112D4E]/55">No hay variantes registradas.</td></tr>`
                    : variants.map((variant) => renderVariantRow(variant, selectedCategory)).join('');
                variantsBody.querySelectorAll('.product-variant-edit').forEach((button, index) => {
                    button.addEventListener('click', () => {
                        editingVariantIndex = index;
                        editingVariantSnapshot = {
                            variant: comparableVariant(variants[index]),
                            brand: productMetaValues.brand,
                            material: productMetaValues.material,
                        };
                        renderVariantFields(variants[index]);
                        variantPanel.classList.remove('hidden');
                    });
                });
                variantsBody.querySelectorAll('.product-variant-remove').forEach((button, index) => {
                    button.addEventListener('click', () => {
                        variants.splice(index, 1);
                        renderVariants();
                    });
                });
            };

            document.getElementById('product-close-main')?.addEventListener('click', () => Swal.close());
            document.getElementById('product-open-variant')?.addEventListener('click', () => {
                Swal.resetValidationMessage();
                if (!syncSelectedCategory()) {
                    Swal.showValidationMessage('Selecciona una categoria antes de agregar variantes.');
                    return;
                }
                editingVariantIndex = null;
                editingVariantSnapshot = null;
                renderVariantFields();
                variantPanel.classList.remove('hidden');
            });
            document.getElementById('product-close-variant')?.addEventListener('click', () => {
                Swal.resetValidationMessage();
                editingVariantIndex = null;
                editingVariantSnapshot = null;
                variantPanel.classList.add('hidden');
            });
            document.getElementById('product-add-variant')?.addEventListener('click', () => {
                Swal.resetValidationMessage();
                if (!syncSelectedCategory()) return;

                const requiredVariantFields = [
                    selectedCategory.usa_marca ? { id: 'product-brand', message: 'Selecciona una marca.' } : null,
                    selectedCategory.usa_material ? { id: 'product-material', message: 'Selecciona un material.' } : null,
                    selectedCategory.usa_seccion ? { id: 'variant-section', message: 'Selecciona una seccion.' } : null,
                    selectedCategory.usa_color ? { id: 'variant-color', message: 'Selecciona un color.' } : null,
                    selectedCategory.campo_principal_variante !== 'Unico'
                        ? { id: 'variant-value', message: `Selecciona ${variantLabel(selectedCategory).toLowerCase()}.` }
                        : null,
                    { id: 'variant-stock', message: 'Ingresa el stock actual.' },
                    { id: 'variant-purchase', message: 'Ingresa el precio de compra.' },
                    { id: 'variant-sale', message: 'Ingresa el precio de venta.' },
                ].filter(Boolean);

                const missingField = requiredVariantFields.find(({ id }) => !selectedValue(id).trim());
                if (missingField) {
                    Swal.showValidationMessage(missingField.message);
                    document.getElementById(missingField.id)?.focus();
                    return;
                }

                const row = {
                    image: document.getElementById('variant-image')?.files?.[0] ?? variants[editingVariantIndex]?.image ?? null,
                    image_path: variants[editingVariantIndex]?.image_path ?? '',
                    image_url: variants[editingVariantIndex]?.image_url ?? '',
                    image_preview: '',
                    brand: selectedCategory.usa_marca ? selectedValue('product-brand') : '',
                    material: selectedCategory.usa_material ? selectedValue('product-material') : '',
                    section: selectedCategory.usa_seccion ? selectedValue('variant-section') : '',
                    color: selectedCategory.usa_color ? selectedValue('variant-color') : '',
                    variant_type: selectedCategory.campo_principal_variante,
                    variant_value: selectedCategory.campo_principal_variante === 'Unico' ? 'Unico' : selectedValue('variant-value'),
                    stock: Number(selectedValue('variant-stock') || 0),
                    purchase_price: Number(selectedValue('variant-purchase') || 0),
                    sale_price: Number(selectedValue('variant-sale') || 0),
                };
                if (editingVariantIndex !== null) {
                    const hasVariantChanges = JSON.stringify(comparableVariant(row)) !== JSON.stringify(editingVariantSnapshot?.variant);
                    const hasBrandChange = selectedCategory.usa_marca && selectedValue('product-brand') !== (editingVariantSnapshot?.brand ?? '');
                    const hasMaterialChange = selectedCategory.usa_material && selectedValue('product-material') !== (editingVariantSnapshot?.material ?? '');

                    if (!hasVariantChanges && !hasBrandChange && !hasMaterialChange) {
                        Swal.showValidationMessage('No hiciste cambios para actualizar.');
                        return;
                    }
                }
                if (row.image) {
                    row.image_preview = URL.createObjectURL(row.image);
                } else {
                    row.image_preview = row.image_url;
                }
                if (editingVariantIndex === null) {
                    variants.push(row);
                } else {
                    variants[editingVariantIndex] = row;
                    editingVariantIndex = null;
                    editingVariantSnapshot = null;
                }
                renderVariants();
                variantPanel.classList.add('hidden');
            });

            renderGeneralFields();
            renderVariantFields();
            renderVariants();
        },
        preConfirm: () => {
            const categoryId = document.getElementById('product-category')?.value;
            const category = categories.find((item) => String(item.id) === String(categoryId));
            const payload = {
                category_id: categoryId,
                code: document.getElementById('product-code')?.value.trim(),
                name: document.getElementById('product-name')?.value.trim().toUpperCase(),
                brand: category?.usa_marca ? document.getElementById('product-brand')?.value : '',
                material: category?.usa_material ? document.getElementById('product-material')?.value : '',
                min_stock: document.getElementById('product-min-stock')?.value || 0,
                image: document.getElementById('product-image')?.files?.[0] ?? null,
                description: document.getElementById('product-description')?.value.trim(),
                variants,
            };
            const productImageError = imageErrorMessage(payload.image, 'La imagen del producto');

            if (!payload.category_id) {
                Swal.showValidationMessage('Selecciona una categoria.');
                document.getElementById('product-category')?.focus();
                return false;
            }

            if (!payload.code) {
                Swal.showValidationMessage('Ingresa el codigo del producto.');
                document.getElementById('product-code')?.focus();
                return false;
            }

            if (!payload.name) {
                Swal.showValidationMessage('Ingresa el nombre del producto.');
                document.getElementById('product-name')?.focus();
                return false;
            }

            if (payload.variants.length === 0) {
                Swal.showValidationMessage('Agrega al menos una variante.');
                return false;
            }

            const invalidVariant = payload.variants.find((variant) =>
                (category?.usa_marca && !variant.brand)
                || (category?.usa_material && !variant.material)
                || (category?.usa_seccion && !variant.section)
                || (category?.usa_color && !variant.color)
                || !variant.variant_value
                || variant.stock === ''
                || variant.stock === null
                || variant.purchase_price === ''
                || variant.purchase_price === null
                || variant.sale_price === ''
                || variant.sale_price === null
            );

            if (invalidVariant) {
                Swal.showValidationMessage('Completa los datos obligatorios de todas las variantes.');
                return false;
            }

            if (productImageError) {
                Swal.showValidationMessage(productImageError);
                return false;
            }

            const variantImageError = payload.variants
                .map((variant) => imageErrorMessage(variant.image, 'La imagen de la variante'))
                .find(Boolean);

            if (variantImageError) {
                Swal.showValidationMessage(variantImageError);
                return false;
            }

            return payload;
        },
    });
}
