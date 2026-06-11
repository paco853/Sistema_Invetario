import React, { useRef, useState, useEffect } from 'react';
import { FileText, LogOut, ShoppingCart, UserCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NotificationBell from './NotificationBell';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayName } from '../../utils/role';

export default function Header({ title = 'Sistema de Inventario', isSidebarOpen = false, pathname = '' }) {
    const showPointOfSaleActions = pathname === '/punto-venta';
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!userMenuOpen) return;
        function handler(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) setUserMenuOpen(false);
        }
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [userMenuOpen]);

    const handleLogout = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    return (
        <header className="flex h-16 items-center gap-4 border-b border-[#24B1B1]/30 bg-gradient-to-r from-[#004d4d] to-[#007979] px-6">

            {/* Left — título de página */}
            <div className="min-w-0 flex-1">
                {!isSidebarOpen && (
                    <span className="text-[12.5px] font-black uppercase tracking-[0.14em] text-white/75">
                        {title}
                    </span>
                )}
            </div>

            {/* Right — acciones */}
            <div className="flex shrink-0 items-center gap-0.5">

                {/* Botones exclusivos de Punto de Venta */}
                {showPointOfSaleActions && (
                    <>
                        <button
                            type="button"
                            aria-label="Carrito"
                            onClick={() => window.dispatchEvent(new CustomEvent('point-of-sale:open-cart'))}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
                        >
                            <ShoppingCart size={20} strokeWidth={2.2} />
                        </button>
                        <button
                            type="button"
                            aria-label="Datos de venta"
                            onClick={() => window.dispatchEvent(new CustomEvent('point-of-sale:open-sale-data'))}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
                        >
                            <FileText size={19} strokeWidth={2.2} />
                        </button>
                        <div className="mx-2 h-5 w-px bg-white/20" />
                    </>
                )}

                {/* Campanita de notificaciones */}
                <NotificationBell />

                <div className="mx-2 h-5 w-px bg-white/20" />

                {/* Usuario */}
                <div className="relative" ref={menuRef}>
                    <button
                        type="button"
                        onClick={() => setUserMenuOpen((v) => !v)}
                        className="flex items-center gap-2 rounded-lg px-2 py-1 transition hover:bg-white/10"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/20">
                            <UserCircle2 size={18} strokeWidth={1.8} className="text-white/70" />
                        </div>
                        <span className="hidden text-[11.5px] font-semibold uppercase tracking-[0.08em] text-white/55 sm:block">
                            {user?.username ?? 'Admin'}
                        </span>
                    </button>

                    {userMenuOpen && (
                        <div className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-card-soft bg-white shadow-xl">
                            <div className="border-b border-card-soft/60 px-4 py-2.5">
                                <p className="text-[12px] font-bold text-text-strong">{user?.name}</p>
                                <p className="text-[10.5px] text-text-strong/40">{getRoleDisplayName(user?.role)}</p>
                            </div>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-50"
                            >
                                <LogOut size={14} strokeWidth={2} />
                                Cerrar sesión
                            </button>
                        </div>
                    )}
                </div>

            </div>
        </header>
    );
}
