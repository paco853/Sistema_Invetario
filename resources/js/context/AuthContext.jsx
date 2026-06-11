import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService, applyToken, getStoredToken } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!getStoredToken()) {
            setLoading(false);
            return;
        }
        authService.getUser()
            .then(setUser)
            .catch(() => applyToken(null))
            .finally(() => setLoading(false));
    }, []);

    const login = useCallback(async (username, password) => {
        const u = await authService.login(username, password);
        setUser(u);
        return u;
    }, []);

    const logout = useCallback(async () => {
        await authService.logout();
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
