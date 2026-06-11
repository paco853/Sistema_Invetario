import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    BarChart3,
    Boxes,
    ChartNoAxesCombined,
    CreditCard,
    Settings,
    Shirt,
    Tags,
    UserRound,
} from 'lucide-react';

const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: BarChart3 },
    { label: 'Punto de Venta', path: '/punto-venta', icon: CreditCard },
    { label: 'Productos', path: '/productos', icon: Shirt },
    { label: 'Categorias', path: '/categorias', icon: Tags },
    { label: 'Inventario', path: '/inventario', icon: Boxes },
    { label: 'Reportes', path: '/reportes', icon: ChartNoAxesCombined },
    { label: 'Usuarios', path: '/usuarios', icon: UserRound },
    { label: 'Configuracion', path: '/configuracion', icon: Settings },
];

export default function Sidebar({ isOpen, onToggle }) {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <aside
            className={`relative flex min-h-screen flex-col bg-gradient-to-b from-[#003d3d] via-[#005e5e] to-[#007979] transition-all duration-300 ${
                isOpen ? 'w-56' : 'w-14'
            }`}
        >
            {/* Grid texture overlay */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.025]"
                style={{
                    backgroundImage:
                        'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                }}
            />
            {/* Toggle */}
            <button
                type="button"
                onClick={onToggle}
                className={`absolute top-5 flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10 focus:outline-none ${
                    isOpen ? 'right-2' : 'left-2'
                }`}
            >
                <img
                    src="/images/icons/ocultar.png"
                    alt=""
                    className={`h-5 w-5 opacity-40 transition-all duration-300 hover:opacity-75 ${
                        isOpen ? '' : 'rotate-180'
                    }`}
                />
            </button>

            {/* Logo */}
            <div className={`${isOpen ? 'px-3 pb-4 pt-7 pr-9' : 'h-20'}`}>
                {isOpen && (
                    <div className="flex max-w-full items-start gap-0">
                        <img
                            src="/images/icons/logo.png"
                            alt="Tienda Deportiva Verito"
                            className="mt-0.5 h-[70px] w-[70px] shrink-0 object-contain"
                        />
                        <div className="-ml-1 min-w-0 flex-1 overflow-visible leading-none">
                            <p className="text-[16px] font-black italic leading-[0.9] tracking-wide text-[#F9F7F7]">
                                TIENDA
                            </p>
                            <p className="mt-0.5 text-[16px] font-black italic leading-[0.9] tracking-wide text-[#F9F7F7]">
                                DEPORTIVA
                            </p>
                            <p
                                className="mt-0.5 whitespace-nowrap bg-gradient-to-r from-[#24B1B1] to-[#a8f0f0] bg-clip-text text-[27px] font-black italic leading-none tracking-[-0.04em] text-transparent"
                                style={{
                                    filter: 'drop-shadow(0 0 6px rgba(36, 177, 177, 0.5))',
                                }}
                            >
                                VERITO
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Teal accent separator */}
            {isOpen && (
                <div className="mx-3 mb-3 h-px bg-gradient-to-r from-[#24B1B1]/70 via-[#24B1B1]/20 to-transparent" />
            )}

            {/* Nav */}
            <nav className={`flex-1 space-y-0.5 ${isOpen ? 'px-3' : 'px-2'}`}>
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.path}
                            type="button"
                            onClick={() => navigate(item.path)}
                            title={item.label}
                            className={`relative flex w-full items-center overflow-hidden rounded-lg py-2 font-bold transition-all duration-200 ${
                                isOpen
                                    ? 'gap-2.5 px-3 text-left text-[11px] uppercase tracking-[0.06em]'
                                    : 'justify-center px-2'
                            } ${
                                isActive
                                    ? 'bg-white/12 text-white'
                                    : 'text-white/45 hover:bg-white/8 hover:text-white/85 hover:translate-x-0.5'
                            }`}
                        >
                            {/* Teal bar indicator — animada */}
                            {isActive && (
                                <span className="sidebar-active-bar absolute left-0 top-1/2 h-[55%] w-[3px] -translate-y-1/2 rounded-r-full bg-[#24B1B1]" />
                            )}

                            <Icon
                                size={isOpen ? 17 : 21}
                                strokeWidth={isActive ? 2.5 : 1.8}
                                style={isActive ? { color: '#24B1B1', filter: 'drop-shadow(0 0 4px rgba(36,177,177,0.5))' } : undefined}
                                className={`shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : 'scale-100'}`}
                            />
                            {isOpen && <span>{item.label}</span>}
                        </button>
                    );
                })}
            </nav>

            {/* Bottom teal accent line */}
            <div className="h-[3px] bg-gradient-to-r from-transparent via-[#24B1B1]/30 to-transparent" />
        </aside>
    );
}
