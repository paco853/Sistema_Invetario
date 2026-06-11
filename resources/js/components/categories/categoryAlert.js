import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

const icons = {
    alignLeft: '<path d="M21 6H3"/><path d="M15 12H3"/><path d="M17 18H3"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    layers:
        '<path d="m12.83 2.18 8 4a1 1 0 0 1 0 1.79l-8 4a1.85 1.85 0 0 1-1.66 0l-8-4a1 1 0 0 1 0-1.79l8-4a1.85 1.85 0 0 1 1.66 0Z"/><path d="m22 12.5-9.17 4.59a1.85 1.85 0 0 1-1.66 0L2 12.5"/><path d="m22 17.5-9.17 4.59a1.85 1.85 0 0 1-1.66 0L2 17.5"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    settings:
        '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.51a2 2 0 0 1 1-1.72l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z"/><circle cx="12" cy="12" r="3"/>',
    tag: '<path d="M12.6 2H4a2 2 0 0 0-2 2v8.6a2 2 0 0 0 .6 1.4l7.4 7.4a2 2 0 0 0 2.8 0l8.6-8.6a2 2 0 0 0 0-2.8L14 2.6A2 2 0 0 0 12.6 2Z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
};

const icon = (name, className = 'h-3.5 w-3.5') => `
    <svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        ${icons[name]}
    </svg>
`;

const inputClass =
    'h-8 w-full rounded-md border border-[#FFE0C5] bg-white px-2.5 text-[11px] font-semibold text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/40 focus:border-[#007979] focus:ring-2 focus:ring-[#FFE0C5]/80';

const labelClass = 'mb-0.5 block text-[11px] font-black text-[#112D4E]';

const field = ({ id, label, placeholder, type = 'text', required = false, value = '' }) => `
    <div>
        <label class="${labelClass}" for="${id}">${label}</label>
        <input
            id="${id}"
            type="${type}"
            class="${inputClass}"
            placeholder="${placeholder}"
            value="${value ?? ''}"
            ${required ? 'required aria-required="true"' : ''}
        />
    </div>
`;

const yesNoControl = ({ name, label, checked = true }) => `
    <div class="rounded-md border border-[#FFE0C5] bg-white px-2 py-1.5">
        <p class="mb-1 text-[10px] font-black text-[#112D4E]">${label}</p>
        <div class="grid grid-cols-2 gap-1.5">
            <label class="category-radio flex h-6 cursor-pointer items-center justify-center rounded-md border border-[#FFE0C5] text-[10px] font-black text-[#112D4E]/70 transition hover:border-[#007979]">
                <input type="radio" name="${name}" value="si" class="peer hidden" ${checked ? 'checked' : ''} />
                <span class="peer-checked:text-[#007979]">Si</span>
            </label>
            <label class="category-radio flex h-6 cursor-pointer items-center justify-center rounded-md border border-[#FFE0C5] text-[10px] font-black text-[#112D4E]/70 transition hover:border-[#007979]">
                <input type="radio" name="${name}" value="no" class="peer hidden" ${checked ? '' : 'checked'} />
                <span class="peer-checked:text-[#007979]">No</span>
            </label>
        </div>
    </div>
`;

export function showCreateCategoryAlert(category = null) {
    const isEditing = Boolean(category);

    return Swal.fire({
        title: '',
        html: `
            <div class="text-left text-[#112D4E]">
                <div class="mb-2.5 flex items-center gap-2.5 rounded-md border border-[#FFE0C5] bg-[#FFF8F2] px-3 py-2.5 shadow-sm">
                    <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#007979] text-white shadow-sm">
                        ${icon('layers', 'h-4 w-4')}
                    </div>
                    <div>
                        <h2 class="text-[17px] font-black leading-tight text-[#112D4E]">
                            ${isEditing ? 'Editar categoria' : 'Nueva categoria'}
                        </h2>
                        <p class="text-[10px] leading-tight text-[#112D4E]/60">
                            Tienda Deportiva Verito
                        </p>
                    </div>
                </div>

                <section class="rounded-md border border-[#FFE0C5] bg-white p-2.5 shadow-sm">
                    <div class="mb-1.5 flex items-center gap-2 text-[11px] font-black text-[#007979]">
                        ${icon('tag', 'h-3.5 w-3.5')}
                        1. Datos generales
                    </div>
                    <div class="grid grid-cols-2 gap-2.5">
                        ${field({
                            id: 'category-name',
                            label: 'Nombre de categoria *',
                            placeholder: 'Ej: ROPA DEPORTIVA',
                            required: true,
                            value: category?.nombre?.toUpperCase() ?? '',
                        })}
                        <div>
                            <label class="${labelClass}" for="category-description">Descripcion</label>
                            <textarea
                                id="category-description"
                                class="h-8 w-full resize-none rounded-md border border-[#FFE0C5] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/40 focus:border-[#007979] focus:ring-2 focus:ring-[#FFE0C5]/80"
                                placeholder="Descripcion de la categoria"
                            >${category?.descripcion ?? ''}</textarea>
                        </div>
                    </div>
                </section>

                <section class="mt-2 rounded-md border border-[#FFE0C5] bg-white p-2.5 shadow-sm">
                    <div class="mb-1.5 flex items-center gap-2 text-[11px] font-black text-[#007979]">
                        ${icon('settings', 'h-3.5 w-3.5')}
                        2. Configuracion de variante
                    </div>
                    <div class="grid grid-cols-1 gap-2.5">
                        <div>
                            <label class="${labelClass}" for="category-variant-main">Campo principal de variante *</label>
                            <select id="category-variant-main" class="${inputClass}">
                                ${['Talla', 'Numero', 'Medida', 'Talla / Medida', 'Unico']
                                    .map((option) => `<option ${option === category?.campo_principal_variante ? 'selected' : ''}>${option}</option>`)
                                    .join('')}
                            </select>
                        </div>
                    </div>
                </section>

                <section class="mt-2 rounded-md border border-[#FFE0C5] bg-white p-2.5 shadow-sm">
                    <div class="mb-1.5 flex items-center gap-2 text-[11px] font-black text-[#007979]">
                        ${icon('list', 'h-3.5 w-3.5')}
                        3. Campos que usara esta categoria
                    </div>

                    <div class="grid grid-cols-4 gap-1.5">
                        ${yesNoControl({ name: 'category-use-color', label: 'Usa color?', checked: category?.usa_color ?? true })}
                        ${yesNoControl({ name: 'category-use-section', label: 'Usa seccion?', checked: category?.usa_seccion ?? true })}
                        ${yesNoControl({ name: 'category-use-brand', label: 'Usa marca?', checked: category?.usa_marca ?? true })}
                        ${yesNoControl({ name: 'category-use-material', label: 'Usa material?', checked: category?.usa_material ?? true })}
                    </div>
                </section>
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: isEditing ? 'Actualizar categoria' : 'Guardar categoria',
        cancelButtonText: 'Cancelar',
        buttonsStyling: false,
        width: 560,
        focusConfirm: false,
        customClass: {
            popup: 'rounded-lg border-t-4 border-[#007979] bg-[#FFF8F2] p-0',
            htmlContainer: 'm-0 px-4 pb-0 pt-3.5',
            actions: 'mt-3 flex items-center justify-end gap-2 px-4 pb-4',
            confirmButton:
                'inline-flex h-8 items-center justify-center rounded-md bg-[#007979] px-5 text-[11px] font-black text-white shadow-sm transition hover:bg-[#112D4E] focus:outline-none focus:ring-2 focus:ring-[#FFE0C5]',
            cancelButton:
                'inline-flex h-8 items-center justify-center rounded-md border border-[#FFE0C5] bg-white px-5 text-[11px] font-black text-[#112D4E] transition hover:bg-[#FFF8F2] focus:outline-none focus:ring-2 focus:ring-[#FFE0C5]',
        },
        didOpen: () => {
            const nameInput = document.getElementById('category-name');

            nameInput?.addEventListener('input', (event) => {
                const cursorPosition = event.target.selectionStart;
                event.target.value = event.target.value.toUpperCase();
                event.target.setSelectionRange(cursorPosition, cursorPosition);
            });

            const paintRadios = () => {
                document.querySelectorAll('.category-radio').forEach((label) => {
                    const input = label.querySelector('input');
                    label.className = input?.checked
                        ? 'category-radio flex h-6 cursor-pointer items-center justify-center rounded-md border border-[#007979] bg-[#FFE0C5]/60 text-[10px] font-black text-[#007979] transition'
                        : 'category-radio flex h-6 cursor-pointer items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[10px] font-black text-[#112D4E]/70 transition hover:border-[#007979]';
                });
            };

            document.querySelectorAll('.category-radio input').forEach((radio) => {
                radio.addEventListener('change', paintRadios);
            });

            paintRadios();
        },
        preConfirm: () => {
            const getRadioValue = (name) =>
                document.querySelector(`input[name="${name}"]:checked`)?.value === 'si';

            const category = {
                nombre: document.getElementById('category-name')?.value.trim().toUpperCase(),
                descripcion: document.getElementById('category-description')?.value.trim(),
                campo_principal_variante: document.getElementById('category-variant-main')?.value,
                opciones_variante: [],
                usa_color: getRadioValue('category-use-color'),
                usa_seccion: getRadioValue('category-use-section'),
                secciones: [],
                usa_marca: getRadioValue('category-use-brand'),
                usa_material: getRadioValue('category-use-material'),
                activa: true,
            };

            if (!category.nombre) {
                Swal.showValidationMessage('Ingresa el nombre de la categoria.');
                document.getElementById('category-name')?.focus();
                return false;
            }

            return category;
        },
    });
}
