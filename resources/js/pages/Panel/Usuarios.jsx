import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Edit2,
    Loader2,
    Lock,
    Mail,
    Plus,
    Search,
    Trash2,
    User,
    UserCheck,
    UserX,
    Users,
    X,
} from 'lucide-react';
import { userService } from '../../services/userService';
import { ROLES, getRoleConfig } from '../../utils/role';

let usersSnapshot = null;

// ─── Helpers ────────────────────────────────────────────────────────────────

function initials(name = '') {
    return name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0] ?? '')
        .join('')
        .toUpperCase();
}

function formatDate(iso) {
    if (!iso) return '—';
    try {
        const [y, m, d] = iso.split('T')[0].split('-');
        return new Date(+y, +m - 1, +d).toLocaleDateString('es-PE', {
            day: '2-digit', month: 'short', year: 'numeric',
        });
    } catch {
        return iso;
    }
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

function SkeletonRow() {
    return (
        <div className="flex animate-pulse items-center gap-4 border-b border-card-soft/40 px-6 py-4">
            <div className="h-9 w-9 shrink-0 rounded-full bg-[#FFF0E4]" />
            <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/3 rounded bg-[#FFF0E4]" />
                <div className="h-2.5 w-1/2 rounded bg-[#FFF0E4]" />
            </div>
            <div className="h-5 w-16 shrink-0 rounded-full bg-[#FFF0E4]" />
            <div className="h-5 w-14 shrink-0 rounded-full bg-[#FFF0E4]" />
            <div className="flex gap-2">
                <div className="h-8 w-8 rounded-lg bg-[#FFF0E4]" />
                <div className="h-8 w-8 rounded-lg bg-[#FFF0E4]" />
            </div>
        </div>
    );
}

// ─── Modal ───────────────────────────────────────────────────────────────────

function UserModal({ user, onClose, onSaved }) {
    const isEdit = !!user?.id;
    const [form, setForm] = useState({
        name: user?.name ?? '',
        username: user?.username ?? '',
        email: user?.email ?? '',
        password: '',
        role: user?.role ?? 'vendedor',
        activo: user?.activo ?? true,
    });
    // El rol no se muestra en el formulario — nuevos usuarios siempre son Vendedor.
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    const set = (field, value) => {
        setForm((f) => ({ ...f, [field]: value }));
        setErrors((e) => ({ ...e, [field]: undefined }));
    };

    const validate = () => {
        const errs = {};
        if (!form.name.trim()) errs.name = 'El nombre es requerido.';
        if (!form.username.trim()) errs.username = 'El nombre de usuario es requerido.';
        else if (/\s/.test(form.username)) errs.username = 'Sin espacios.';
        if (!form.email.trim()) errs.email = 'El email es requerido.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Email inválido.';
        if (!isEdit && !form.password) errs.password = 'La contraseña es requerida.';
        if (form.password && form.password.length < 6) errs.password = 'Mínimo 6 caracteres.';
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setSaving(true);
        try {
            const payload = { ...form };
            if (!payload.password) delete payload.password;

            const saved = isEdit
                ? await userService.update(user.id, payload)
                : await userService.create(payload);

            onSaved(saved, isEdit);
        } catch (err) {
            const serverErrors = err?.response?.data?.errors ?? {};
            setErrors(serverErrors);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />

            <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between bg-gradient-to-r from-[#004d4d] to-[#007979] px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10">
                            <User size={15} strokeWidth={2.2} className="text-white" />
                        </div>
                        <h2 className="text-[13px] font-black uppercase tracking-[0.1em] text-white/85">
                            {isEdit ? 'Editar Usuario' : 'Nuevo Usuario'}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-white/40 transition hover:text-white"
                    >
                        <X size={15} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
                    {/* Nombre */}
                    <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#112D4E]/60">
                            <User size={11} /> Nombre completo
                        </label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => set('name', e.target.value)}
                            placeholder="Ej. María García"
                            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/25 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#24B1B1]/15 ${
                                errors.name ? 'border-red-400 bg-red-50' : 'border-[#FFE0C5] bg-[#FFFAF6]'
                            }`}
                        />
                        {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>}
                    </div>

                    {/* Username */}
                    <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#112D4E]/60">
                            <User size={11} /> Nombre de usuario
                        </label>
                        <input
                            type="text"
                            value={form.username}
                            onChange={(e) => set('username', e.target.value.toLowerCase().replace(/\s/g, ''))}
                            placeholder="Ej. maria.garcia"
                            autoComplete="off"
                            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/25 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#24B1B1]/15 ${
                                errors.username ? 'border-red-400 bg-red-50' : 'border-[#FFE0C5] bg-[#FFFAF6]'
                            }`}
                        />
                        {errors.username && <p className="mt-1 text-[11px] text-red-500">{errors.username}</p>}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#112D4E]/60">
                            <Mail size={11} /> Correo electrónico
                        </label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => set('email', e.target.value)}
                            placeholder="correo@ejemplo.com"
                            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/25 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#24B1B1]/15 ${
                                errors.email ? 'border-red-400 bg-red-50' : 'border-[#FFE0C5] bg-[#FFFAF6]'
                            }`}
                        />
                        {errors.email && <p className="mt-1 text-[11px] text-red-500">{errors.email}</p>}
                    </div>

                    {/* Contraseña */}
                    <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#112D4E]/60">
                            <Lock size={11} /> Contraseña {isEdit && <span className="font-normal normal-case tracking-normal text-[#112D4E]/35">(dejar vacío para no cambiar)</span>}
                        </label>
                        <input
                            type="password"
                            value={form.password}
                            onChange={(e) => set('password', e.target.value)}
                            placeholder={isEdit ? '••••••' : 'Mínimo 6 caracteres'}
                            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/25 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#24B1B1]/15 ${
                                errors.password ? 'border-red-400 bg-red-50' : 'border-[#FFE0C5] bg-[#FFFAF6]'
                            }`}
                        />
                        {errors.password && <p className="mt-1 text-[11px] text-red-500">{errors.password}</p>}
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-md bg-[#FFE0C5] px-6 py-2.5 text-sm font-black text-[#112D4E] transition hover:bg-[#FFE0C5]"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center justify-center gap-2 rounded-md bg-[#24B1B1] px-6 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-[#005e5e] disabled:opacity-60"
                        >
                            {saving ? <Loader2 size={15} className="animate-spin" /> : null}
                            {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear usuario'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────

function DeleteConfirm({ user, onClose, onDeleted }) {
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await userService.remove(user.id);
            onDeleted(user.id);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
            <div className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="px-6 pb-5 pt-6 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
                        <Trash2 size={24} strokeWidth={1.8} className="text-red-500" />
                    </div>
                    <h3 className="text-base font-black text-[#112D4E]">¿Eliminar usuario?</h3>
                    <p className="mt-2 text-sm text-[#112D4E]/50">
                        Se eliminará <span className="font-bold text-[#112D4E]">{user.name}</span> permanentemente.
                        Esta acción no se puede deshacer.
                    </p>
                </div>
                <div className="flex gap-3 border-t border-[#F0F4F8] px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 rounded-xl border border-[#FFE0C5] py-2.5 text-sm font-bold text-[#112D4E]/60 transition hover:bg-[#FFF8F2]"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 py-2.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-60"
                    >
                        {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={14} />}
                        {deleting ? 'Eliminando...' : 'Eliminar'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Usuarios() {
    const [users, setUsers] = useState(() => usersSnapshot ?? []);
    const [isLoading, setIsLoading] = useState(() => !usersSnapshot);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [modal, setModal] = useState(null);   // null | { type: 'create'|'edit'|'delete', user? }
    const mountedRef = useRef(false);

    const loadUsers = useCallback(async () => {
        if (usersSnapshot) {
            setIsLoading(false);
        } else {
            setIsLoading(true);
        }

        setError(null);
        try {
            const data = await userService.list();
            usersSnapshot = data;
            setUsers(data);
        } catch {
            setError('No se pudieron cargar los usuarios.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (mountedRef.current) return;
        mountedRef.current = true;
        loadUsers();
    }, [loadUsers]);

    const handleSaved = (savedUser, isEdit) => {
        setUsers((prev) =>
            isEdit
                ? prev.map((u) => (u.id === savedUser.id ? savedUser : u))
                : [savedUser, ...prev],
        );
        usersSnapshot = isEdit
            ? (usersSnapshot ?? []).map((u) => (u.id === savedUser.id ? savedUser : u))
            : [savedUser, ...(usersSnapshot ?? [])];
        setModal(null);
    };

    const handleDeleted = (id) => {
        setUsers((prev) => prev.filter((u) => u.id !== id));
        usersSnapshot = (usersSnapshot ?? []).filter((u) => u.id !== id);
        setModal(null);
    };

    const handleToggleActive = async (user) => {
        const updatedUser = await userService.update(user.id, {
            name: user.name,
            username: user.username,
            email: user.email,
            role: user.role,
            activo: !user.activo,
        });

        setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
        usersSnapshot = (usersSnapshot ?? []).map((u) => (u.id === updatedUser.id ? updatedUser : u));
    };

    const filtered = users.filter((u) => {
        const matchSearch =
            !search ||
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase());
        const matchRole = !roleFilter || u.role === roleFilter;
        return matchSearch && matchRole;
    });

    const stats = {
        total: users.length,
        admins: users.filter((u) => u.role === 'admin').length,
        vendedores: users.filter((u) => u.role === 'vendedor').length,
        inactivos: users.filter((u) => !u.activo).length,
    };

    return (
        <div className="space-y-5">
            {/* Hero header */}
            <div className="px-1 py-1">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#24B1B1]">
                            Sistema de Inventario
                        </p>
                        <h1 className="mt-0.5 text-[20px] font-black leading-none tracking-tight text-[#112D4E]">
                            Gestión de Usuarios
                        </h1>
                    </div>

                    {/* Stats row */}
                    <div className="hidden items-center gap-6 sm:flex">
                        {[
                            { label: 'Total', value: stats.total, color: '#24B1B1' },
                            { label: 'Admins', value: stats.admins, color: '#24B1B1' },
                            { label: 'Vendedores', value: stats.vendedores, color: '#24B1B1' },
                            { label: 'Inactivos', value: stats.inactivos, color: '#f87171' },
                        ].map(({ label, value, color }) => (
                            <div key={label} className="text-center">
                                <p className="text-[1.4rem] font-black tabular-nums leading-none" style={{ color }}>
                                    {isLoading ? '–' : value}
                                </p>
                                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-[#112D4E]/40">
                                    {label}
                                </p>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => setModal({ type: 'create' })}
                        className="flex shrink-0 items-center gap-2 rounded-xl bg-[#007979] px-4 py-2.5 text-sm font-bold text-white shadow transition hover:bg-[#005e5e]"
                    >
                        <Plus size={16} strokeWidth={2.5} />
                        Nuevo usuario
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-48">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#112D4E]/35" strokeWidth={2} />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por nombre o email..."
                        className="w-full rounded-xl border border-[#FFE0C5] bg-white py-2.5 pl-9 pr-4 text-sm text-[#112D4E] outline-none transition placeholder:text-[#112D4E]/30 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#24B1B1]/15"
                    />
                </div>
                <div className="flex rounded-xl border border-[#FFE0C5] bg-white overflow-hidden">
                    {[
                        { value: '', label: 'Todos' },
                        { value: 'admin', label: 'Admin' },
                        { value: 'vendedor', label: 'Vendedor' },
                    ].map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => setRoleFilter(opt.value)}
                            className={`px-4 py-2.5 text-sm font-bold transition ${
                                roleFilter === opt.value
                                    ? 'bg-[#007979] text-white'
                                    : 'text-[#112D4E]/55 hover:bg-[#FFF8F2]'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table card */}
            <div className="overflow-hidden rounded-2xl border border-[#FFE0C5] bg-white shadow-sm">
                {error ? (
                    <div className="flex items-center justify-between px-6 py-4 text-sm text-red-600">
                        <span>{error}</span>
                        <button onClick={loadUsers} className="font-bold underline hover:no-underline">
                            Reintentar
                        </button>
                    </div>
                ) : isLoading ? (
                    <SkeletonRow />
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF8F2]">
                            <Users size={24} strokeWidth={1.7} className="text-[#C8D4E0]" />
                        </div>
                        <p className="mt-4 text-sm font-bold text-[#112D4E]/50">
                            {search || roleFilter ? 'Sin resultados para esta búsqueda' : 'No hay usuarios registrados'}
                        </p>
                        {!search && !roleFilter && (
                            <button
                                type="button"
                                onClick={() => setModal({ type: 'create' })}
                                className="mt-3 text-sm font-bold text-[#24B1B1] hover:underline"
                            >
                                + Crear el primer usuario
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Table header */}
                        <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 border-b border-[#F0F4F8] bg-[#FFFAF6] px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.1em] text-[#112D4E]/40">
                            <span>Usuario</span>
                            <span className="w-20 text-center">Rol</span>
                            <span className="w-20 text-center">Estado</span>
                            <span className="w-28 text-center">Acciones</span>
                        </div>

                        {filtered.map((u) => {
                            const rc = getRoleConfig(u.role);
                            return (
                                <div
                                    key={u.id}
                                    className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 border-b border-card-soft/40 px-6 py-3.5 last:border-b-0 transition hover:bg-[#FFFAF6]"
                                >
                                    {/* User info */}
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div
                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                                            style={{ backgroundColor: rc.color }}
                                        >
                                            {initials(u.name)}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-[#112D4E]">{u.name}</p>
                                            <p className="truncate text-[11px] text-[#112D4E]/40">
                                                {u.username && <span className="font-semibold text-[#24B1B1]">@{u.username} · </span>}
                                                {u.email}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Role */}
                                    <div className="w-20 text-center">
                                        <span
                                            className="rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.06em]"
                                            style={{ backgroundColor: rc.bg, color: rc.color }}
                                        >
                                            {rc.label}
                                        </span>
                                    </div>

                                    {/* Status */}
                                    <div className="w-20 text-center">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                                u.activo
                                                    ? 'bg-green-50 text-green-600'
                                                    : 'bg-[#FFF8F2] text-[#112D4E]/40'
                                            }`}
                                        >
                                            {u.activo ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex w-28 items-center justify-center gap-1">
                                        <button
                                            type="button"
                                            title="Editar"
                                            onClick={() => setModal({ type: 'edit', user: u })}
                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#24B1B1]/60 transition hover:bg-[#EEF2F7] hover:text-[#24B1B1]"
                                        >
                                            <Edit2 size={14} strokeWidth={2} />
                                        </button>
                                        {u.role !== 'admin' && (
                                            <>
                                                <button
                                                    type="button"
                                                    title={u.activo ? 'Dar de baja' : 'Activar usuario'}
                                                    onClick={() => handleToggleActive(u)}
                                                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                                                        u.activo
                                                            ? 'text-amber-500/70 hover:bg-amber-50 hover:text-amber-600'
                                                            : 'text-green-500/70 hover:bg-green-50 hover:text-green-600'
                                                    }`}
                                                >
                                                    {u.activo ? <UserX size={14} strokeWidth={2} /> : <UserCheck size={14} strokeWidth={2} />}
                                                </button>
                                                <button
                                                    type="button"
                                                    title="Eliminar"
                                                    onClick={() => setModal({ type: 'delete', user: u })}
                                                    className="flex h-8 w-8 items-center justify-center rounded-lg text-red-400/60 transition hover:bg-red-50 hover:text-red-500"
                                                >
                                                    <Trash2 size={14} strokeWidth={2} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>

            {/* Modals */}
            {modal?.type === 'create' && (
                <UserModal onClose={() => setModal(null)} onSaved={handleSaved} />
            )}
            {modal?.type === 'edit' && (
                <UserModal user={modal.user} onClose={() => setModal(null)} onSaved={handleSaved} />
            )}
            {modal?.type === 'delete' && (
                <DeleteConfirm user={modal.user} onClose={() => setModal(null)} onDeleted={handleDeleted} />
            )}
        </div>
    );
}
