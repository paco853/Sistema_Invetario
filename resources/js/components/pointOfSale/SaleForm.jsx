import React from 'react';
import { CreditCard, Hash, Phone, ShoppingCart, User } from 'lucide-react';

const inputClass = 'h-11 w-full rounded-md border border-[#FFE0C5] pl-3 pr-9 text-[11px] font-semibold outline-none placeholder:text-[#94A3B8] focus:border-[#24B1B1] focus:ring-2 focus:ring-[#FFE0C5]';

function FieldIcon({ Icon }) {
    return <Icon size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#24B1B1]" />;
}

export default function SaleForm({
    saleData,
    cartEmpty,
    submitting,
    onChange,
    onConfirm,
    onCancel,
}) {
    return (
        <section className="bg-white text-[#112D4E]">
            <div className="space-y-4">

                {/* Nombre */}
                <label className="block">
                    <span className="mb-2 block text-[10px] font-black">Nombre del cliente <span className="font-normal text-[#94A3B8]">(opcional)</span></span>
                    <div className="relative">
                        <input
                            type="text"
                            value={saleData.customerName}
                            onChange={(e) => onChange('customerName', e.target.value)}
                            placeholder="Ingresa el nombre del cliente"
                            className={inputClass}
                        />
                        <FieldIcon Icon={User} />
                    </div>
                </label>

                {/* CI + Teléfono en fila */}
                <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                        <span className="mb-2 block text-[10px] font-black">CI <span className="font-normal text-[#94A3B8]">(opcional)</span></span>
                        <div className="relative">
                            <input
                                type="text"
                                value={saleData.customerCI}
                                onChange={(e) => onChange('customerCI', e.target.value)}
                                placeholder="12345678"
                                className={inputClass}
                            />
                            <FieldIcon Icon={Hash} />
                        </div>
                    </label>
                    <label className="block">
                        <span className="mb-2 block text-[10px] font-black">Teléfono <span className="font-normal text-[#94A3B8]">(opcional)</span></span>
                        <div className="relative">
                            <input
                                type="tel"
                                inputMode="numeric"
                                value={saleData.customerPhone}
                                onChange={(e) => onChange('customerPhone', e.target.value.replace(/\D/g, ''))}
                                placeholder="79999999"
                                className={inputClass}
                            />
                            <FieldIcon Icon={Phone} />
                        </div>
                    </label>
                </div>

                {/* Método de pago */}
                <label className="block">
                    <span className="mb-2 block text-[10px] font-black">Método de pago</span>
                    <div className="relative">
                        <select
                            value={saleData.paymentMethod}
                            onChange={(e) => onChange('paymentMethod', e.target.value)}
                            className="h-11 w-full appearance-none rounded-md border border-[#FFE0C5] bg-white px-3 pr-9 text-[11px] font-semibold outline-none focus:border-[#24B1B1] focus:ring-2 focus:ring-[#FFE0C5]"
                        >
                            <option>QR</option>
                            <option>Efectivo</option>
                            <option>Tarjeta</option>
                            <option>Transferencia</option>
                        </select>
                        <FieldIcon Icon={CreditCard} />
                    </div>
                </label>

                {/* Descuento */}
                <label className="block">
                    <span className="mb-2 block text-[10px] font-black">Descuento</span>
                    <input
                        type="number"
                        min="0"
                        value={saleData.discount}
                        onChange={(e) => onChange('discount', e.target.value)}
                        placeholder="0.00"
                        className="h-11 w-full rounded-md border border-[#FFE0C5] px-3 text-[11px] font-semibold outline-none placeholder:text-[#94A3B8] focus:border-[#24B1B1] focus:ring-2 focus:ring-[#FFE0C5]"
                    />
                </label>

                {/* Observación */}
                <label className="block">
                    <span className="mb-2 block text-[10px] font-black">Observación <span className="font-normal text-[#94A3B8]">(opcional)</span></span>
                    <textarea
                        value={saleData.observation}
                        onChange={(e) => onChange('observation', e.target.value)}
                        placeholder="Escribe una observación..."
                        className="min-h-20 w-full resize-none rounded-md border border-[#FFE0C5] px-3 py-3 text-[11px] font-semibold outline-none placeholder:text-[#94A3B8] focus:border-[#24B1B1] focus:ring-2 focus:ring-[#FFE0C5]"
                    />
                </label>

                <button
                    type="button"
                    disabled={cartEmpty || submitting}
                    onClick={onConfirm}
                    className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#005BFF] text-[11px] font-black text-white shadow-sm transition hover:bg-[#004FE0] disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
                >
                    <ShoppingCart size={14} />
                    {submitting ? 'Procesando...' : 'Confirmar venta'}
                </button>
            </div>
        </section>
    );
}
