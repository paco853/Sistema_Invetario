import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

const pageTitles = {
    '/dashboard': 'Dashboard',
    '/punto-venta': 'Punto de Venta',
    '/productos': 'Productos',
    '/categorias': 'Categorias',
    '/inventario': 'Inventario',
    '/reportes': 'Reportes',
    '/usuarios': 'Usuarios',
    '/configuracion': 'Configuracion',
};

export default function Layout({ children }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const location = useLocation();
    const title = pageTitles[location.pathname] || 'Sistema de Inventario';

    const toggleSidebar = () => {
        setIsSidebarOpen((currentValue) => !currentValue);
    };

    return (
        <div className="flex min-h-screen bg-bg-soft text-text-strong">
            <Sidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} />

            <div className="flex min-w-0 flex-1 flex-col">
                <Header title={title} isSidebarOpen={isSidebarOpen} pathname={location.pathname} />

                <main className="flex-1 p-6">
                    <div key={location.key} className="page-enter">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
