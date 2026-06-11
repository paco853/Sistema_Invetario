import React from 'react';
import { ArrowRight, CreditCard, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import ProductVisual from './ProductVisual';
import { calculateLineTotal } from '../../utils/calculateTotal';
import { formatMoney } from '../../utils/formatMoney';

export default function SaleCart({
    items,
    subtotal,
    discount,
    total,
    onQuantityChange,
    onRemove,
    onClear,
    onCheckout,
}) {
    return (
        <section className="bg-white text-[#112D4E]">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 text-sm font-black">
                    <ShoppingCart size={16} className="text-[#24B1B1]" />
                    Carrito de venta <span className="text-[#24B1B1]">({items.length})</span>
                </h2>
            </div>

            <div className="overflow-hidden rounded-md border border-[#E2E8F0]">
                <div className="grid grid-cols-[1.35fr_0.62fr_0.7fr_0.68fr_24px] bg-[#F8FAFC] px-2 py-3 text-[8px] font-black uppercase">
                    <span>Producto</span>
                    <span className="text-center">Precio</span>
                    <span className="text-center">Cant.</span>
                    <span className="text-right">Subtotal</span>
                    <span />
                </div>
                {items.length === 0 ? (
                    <div className="px-3 py-10 text-center text-xs font-semibold text-[#64748B]">
                        Agrega productos para iniciar una venta.
                    </div>
                ) : items.map((item) => (
                    <div
                        key={item.id}
                        className="grid grid-cols-[1.35fr_0.62fr_0.7fr_0.68fr_24px] items-center border-t border-[#E2E8F0] px-2 py-3 text-[9px]"
                    >
                        <div className="flex min-w-0 items-center gap-2">
                            <ProductVisual item={item} small />
                            <div className="min-w-0">
                                <p className="truncate text-[10px] font-black leading-tight">{item.product}</p>
                                <p className="truncate text-[8px] font-semibold text-[#64748B]">
                                    {[item.color, item.variant_value].filter(Boolean).join(' / ') || 'Unico'}
                                </p>
                            </div>
                        </div>
                        <span className="text-center font-semibold">{formatMoney(item.sale_price)}</span>
                        <div className="flex items-center justify-center">
                            <div className="inline-flex overflow-hidden rounded-md border border-[#FFE0C5] bg-white">
                                <button
                                    type="button"
                                    onClick={() => onQuantityChange(item.id, item.quantity - 1)}
                                    className="flex h-6 w-6 items-center justify-center text-[#24B1B1]"
                                >
                                    <Minus size={11} />
                                </button>
                                <span className="flex h-6 w-6 items-center justify-center border-x border-[#FFE0C5] font-black">
                                    {item.quantity}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                                    className="flex h-6 w-6 items-center justify-center text-[#24B1B1]"
                                >
                                    <Plus size={11} />
                                </button>
                            </div>
                        </div>
                        <span className="text-right font-black">
                            {formatMoney(calculateLineTotal(item))}
                        </span>
                        <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            className="ml-auto flex h-6 w-6 items-center justify-center rounded-md text-red-500 transition hover:bg-red-50"
                        >
                            <Trash2 size={11} />
                        </button>
                    </div>
                ))}
            </div>

            <div className="mt-5 space-y-4 text-[11px]">
                <div className="flex items-center justify-between font-black">
                    <span>Subtotal</span>
                    <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between font-semibold">
                    <span>Descuento</span>
                    <span>{formatMoney(discount)}</span>
                </div>
                <div className="flex items-center justify-between rounded-md bg-[#F7FBFF] px-3 py-5 font-black">
                    <span className="text-xs">TOTAL A PAGAR</span>
                    <span className="text-xl text-[#24B1B1]">{formatMoney(total)}</span>
                </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4">
                <button
                    type="button"
                    onClick={onClear}
                    disabled={items.length === 0}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-red-200 bg-white text-[10px] font-black text-red-500 shadow-sm transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Trash2 size={13} />
                    Vaciar carrito
                </button>
                <button
                    type="button"
                    onClick={onCheckout}
                    disabled={items.length === 0}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#005BFF] text-[10px] font-black text-white shadow-sm transition hover:bg-[#004FE0] disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
                >
                    <CreditCard size={13} />
                    Ir a pagar
                    <ArrowRight size={13} />
                </button>
            </div>
        </section>
    );
}
