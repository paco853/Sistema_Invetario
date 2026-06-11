import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/layout/Layout';
import Dashboard from '../pages/Panel/Dashboard';
import PuntoVenta from '../pages/Panel/PuntoVenta';
import Productos from '../pages/Panel/Productos';
import Categorias from '../pages/Panel/Categorias';
import Inventario from '../pages/Panel/Inventario';
import Reportes from '../pages/Panel/Reportes';
import Usuarios from '../pages/Panel/Usuarios';
import Configuracion from '../pages/Panel/Configuracion';
import Login from '../pages/Auth/Login';

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F9F7F7]">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#24B1B1] border-t-transparent" />
            </div>
        );
    }

    return user ? children : <Navigate to="/login" replace />;
}

function panel(Page) {
    return (
        <ProtectedRoute>
            <Layout>
                <Page />
            </Layout>
        </ProtectedRoute>
    );
}

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard"    element={panel(Dashboard)} />
                <Route path="/punto-venta"  element={panel(PuntoVenta)} />
                <Route path="/productos"    element={panel(Productos)} />
                <Route path="/categorias"   element={panel(Categorias)} />
                <Route path="/inventario"   element={panel(Inventario)} />
                <Route path="/reportes"     element={panel(Reportes)} />
                <Route path="/usuarios"     element={panel(Usuarios)} />
                <Route path="/configuracion" element={panel(Configuracion)} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
