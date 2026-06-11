import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username.trim() || !password) return;

        setError('');
        setLoading(true);
        try {
            await login(username.trim(), password);
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(
                err?.response?.data?.message ?? 'Error al iniciar sesión.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-[#003333] via-[#005757] to-[#007979] p-4">
            {/* Grid texture */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.035]"
                style={{
                    backgroundImage:
                        'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
                    backgroundSize: '32px 32px',
                }}
            />

            {/* Card */}
            <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">

                {/* Header */}
                <div className="flex flex-col items-center bg-gradient-to-br from-[#004d4d] to-[#007979] px-8 pb-6 pt-8">
                    <img
                        src="/images/icons/logo.png"
                        alt="Tienda Deportiva Verito"
                        className="h-20 w-20 object-contain drop-shadow-lg"
                    />
                    <div className="mt-3 text-center leading-none">
                        <p className="text-[13px] font-black italic tracking-wide text-white">TIENDA DEPORTIVA</p>
                        <p
                            className="mt-0.5 bg-gradient-to-r from-[#24B1B1] to-[#a8f0f0] bg-clip-text text-[28px] font-black italic tracking-[-0.03em] text-transparent"
                            style={{ filter: 'drop-shadow(0 0 8px rgba(36,177,255,0.4))' }}
                        >
                            VERITO
                        </p>
                    </div>
                    <div className="mt-3 h-px w-16 bg-gradient-to-r from-transparent via-[#24B1B1]/60 to-transparent" />
                    <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/45">
                        Sistema de Inventario
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4 px-8 py-7">
                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[12.5px] font-semibold text-red-600">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#112D4E]/55">
                            <User size={11} /> Nombre de usuario
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Ej. admin"
                            autoComplete="username"
                            autoFocus
                            className="w-full rounded-xl border border-[#FFE0C5] bg-white/90 px-4 py-3 text-sm text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/25 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#24B1B1]/15"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#112D4E]/55">
                            <Lock size={11} /> Contraseña
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••"
                                autoComplete="current-password"
                                className="w-full rounded-xl border border-[#FFE0C5] bg-white/90 px-4 py-3 pr-11 text-sm text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/25 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#24B1B1]/15"
                            />
                            <button
                                type="button"
                                tabIndex={-1}
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#112D4E]/30 transition hover:text-[#112D4E]/60"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !username.trim() || !password}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#24B1B1] py-3 text-sm font-black uppercase tracking-[0.1em] text-white shadow transition hover:bg-[#1a9a9a] disabled:opacity-50"
                    >
                        {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                        {loading ? 'Ingresando...' : 'Ingresar'}
                    </button>
                </form>
            </div>
        </div>
    );
}
