import React from 'react';
import { createRoot } from 'react-dom/client';
import '../css/app.css';
import { AuthProvider } from './context/AuthContext';
import AppRouter from './routes/AppRouter';

createRoot(document.getElementById('app')).render(
    <AuthProvider>
        <AppRouter />
    </AuthProvider>
);
