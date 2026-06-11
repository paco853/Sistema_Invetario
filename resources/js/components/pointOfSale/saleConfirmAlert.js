import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import { calculateLineTotal } from '../../utils/calculateTotal';
import { formatMoney } from '../../utils/formatMoney';

const productImage = (item) => {
    const imageUrl = item.image_url || item.product_image_url;

    if (imageUrl) {
        return `
            <div class="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md bg-[#F8FAFC]">
                <img src="${imageUrl}" alt="" class="h-full w-full object-contain" />
            </div>
        `;
    }

    return `
        <div class="flex h-9 w-9 items-center justify-center rounded-md bg-[#F8FAFC]">
            <div class="h-7 w-6 rounded-b-md rounded-t-lg bg-[#E2E8F0] shadow-sm"></div>
        </div>
    `;
};

export function showSaleConfirmAlert({ items, saleData, subtotal, discount, total }) {
    return Swal.fire({
        title: '',
        html: `
            <div class="text-left text-[#0F1F3D]">
                <div class="mb-3 flex items-start justify-between gap-3">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="flex h-6 w-6 items-center justify-center rounded-md bg-[#EEF5FF] text-[#005BFF]">
                                <svg class="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6M9 8h6M5 4h14v16H5z"/></svg>
                            </span>
                            <h2 class="text-base font-black text-[#111827]">Confirmar venta</h2>
                        </div>
                        <p class="mt-1 text-[11px] font-semibold text-[#64748B]">Revisa los datos antes de finalizar la venta.</p>
                    </div>
                    <button id="sale-confirm-close" type="button" class="flex h-7 w-7 items-center justify-center rounded-md text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#334155]">x</button>
                </div>

                <div class="mb-4 grid gap-3 sm:grid-cols-2">
                    <div class="rounded-md border border-[#E2E8F0] bg-white p-3">
                        <p class="text-[10px] font-black text-[#64748B]">Cliente</p>
                        <p class="text-[11px] font-black text-[#111827]">${saleData.customerName || 'Cliente ocasional'}</p>
                    </div>
                    <div class="rounded-md border border-[#E2E8F0] bg-white p-3">
                        <p class="text-[10px] font-black text-[#64748B]">Metodo de pago</p>
                        <p class="text-[11px] font-black text-[#111827]">${saleData.paymentMethod}</p>
                    </div>
                </div>

                <h3 class="mb-2 text-[12px] font-black text-[#111827]">Productos en el carrito</h3>
                <div class="overflow-hidden rounded-md border border-[#E2E8F0]">
                    <div class="grid grid-cols-[1.45fr_0.65fr_0.45fr_0.75fr] bg-[#F8FAFC] px-3 py-2 text-[9px] font-black uppercase text-[#0F1F3D]">
                        <span>Producto</span>
                        <span>Precio</span>
                        <span class="text-center">Cant.</span>
                        <span class="text-right">Subtotal</span>
                    </div>
                    ${items.map((item) => `
                        <div class="grid grid-cols-[1.45fr_0.65fr_0.45fr_0.75fr] items-center border-t border-[#E2E8F0] px-3 py-2 text-[10px]">
                            <div class="flex min-w-0 items-center gap-2">
                                ${productImage(item)}
                                <div class="min-w-0">
                                    <p class="truncate font-black text-[#111827]">${item.product}</p>
                                    <p class="truncate font-semibold text-[#64748B]">${[item.color, item.variant_value].filter(Boolean).join(' / ') || 'Unico'}</p>
                                </div>
                            </div>
                            <span class="font-semibold text-[#111827]">${formatMoney(item.sale_price)}</span>
                            <span class="text-center font-semibold text-[#0F1F3D]">${item.quantity}</span>
                            <span class="text-right font-black text-[#111827]">${formatMoney(calculateLineTotal(item))}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="mt-4 space-y-2 border-b border-[#E2E8F0] pb-3 text-[11px]">
                    <div class="flex items-center justify-between font-black">
                        <span>Subtotal</span>
                        <span>${formatMoney(subtotal)}</span>
                    </div>
                    <div class="flex items-center justify-between font-semibold">
                        <span>Descuento</span>
                        <span>${formatMoney(discount)}</span>
                    </div>
                </div>

                <div class="mt-3 flex items-center justify-between">
                    <span class="text-sm font-black text-[#111827]">TOTAL A PAGAR</span>
                    <span class="text-2xl font-black text-[#005BFF]">${formatMoney(total)}</span>
                </div>

                <div class="mt-4 rounded-md border border-[#BFD7FF] bg-[#EEF5FF] px-3 py-2 text-[10px] font-semibold text-[#1D4ED8]">
                    El stock de los productos se descontara automaticamente despues de confirmar la venta.
                </div>

                <div class="mt-4 grid gap-3 sm:grid-cols-2">
                    <button id="sale-confirm-back" type="button" class="h-10 rounded-md border border-[#E2E8F0] bg-white text-[12px] font-black text-[#475569] transition hover:bg-[#F8FAFC]">Volver</button>
                    <button id="sale-confirm-pay" type="button" class="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#16A34A] text-[12px] font-black text-white transition hover:bg-[#15803D]">Confirmar y cobrar</button>
                </div>
            </div>
        `,
        showConfirmButton: false,
        width: 560,
        background: '#FFFFFF',
        backdrop: 'rgba(15, 23, 42, 0.62)',
        customClass: {
            popup: 'rounded-lg p-0 shadow-2xl',
            htmlContainer: 'm-0 px-5 pb-5 pt-4',
        },
        didOpen: () => {
            document.getElementById('sale-confirm-close')?.addEventListener('click', () => Swal.close());
            document.getElementById('sale-confirm-back')?.addEventListener('click', () => Swal.close());
            document.getElementById('sale-confirm-pay')?.addEventListener('click', () => Swal.clickConfirm());
        },
    });
}
