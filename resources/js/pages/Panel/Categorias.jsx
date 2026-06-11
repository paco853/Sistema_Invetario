import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Edit3, FolderOpen, Plus, Search, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { showCreateCategoryAlert } from '../../components/categories/categoryAlert';
import { categoryService } from '../../services/categoryService';
import { showSuccessToast } from '../../utils/toast';

export default function Categorias() {
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
        from: 0,
        to: 0,
    });
    const lastCategoriesRequestRef = useRef('');

    const loadCategories = async (force = false) => {
        const params = {
            page,
            per_page: pagination.per_page,
            search: debouncedSearch,
        };
        const requestKey = JSON.stringify(params);

        if (!force && lastCategoriesRequestRef.current === requestKey) {
            return;
        }

        lastCategoriesRequestRef.current = requestKey;

        try {
            setLoading(true);
            const response = await categoryService.table(params);

            setCategories(response.data ?? []);
            setPagination({
                current_page: response.current_page ?? 1,
                last_page: response.last_page ?? 1,
                per_page: response.per_page ?? 10,
                total: response.total ?? 0,
                from: response.from ?? 0,
                to: response.to ?? 0,
            });
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudieron cargar las categorias',
                text: error.response?.data?.message || 'Revisa la conexion con la base de datos.',
                confirmButtonColor: '#24B1B1',
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 400);

        return () => window.clearTimeout(timeoutId);
    }, [search]);

    useEffect(() => {
        setPage(1);
    }, [debouncedSearch]);

    useEffect(() => {
        loadCategories();
    }, [page, debouncedSearch]);

    const handleCreateCategory = async () => {
        const result = await showCreateCategoryAlert();

        if (!result.isConfirmed) {
            return;
        }

        try {
            const createdCategory = await categoryService.create(result.value);
            await loadCategories(true);

            showSuccessToast('Categoria guardada');
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudo guardar',
                text: error.response?.data?.message || 'Revisa los datos e intenta nuevamente.',
                confirmButtonColor: '#24B1B1',
            });
        }
    };

    const handleDeleteCategory = async (category) => {
        const result = await Swal.fire({
            icon: 'warning',
            title: 'Quitar categoria',
            text: `Se eliminara ${category.nombre}.`,
            showCancelButton: true,
            confirmButtonText: 'Si, quitar',
            cancelButtonText: 'Cancelar',
            reverseButtons: true,
            buttonsStyling: false,
            background: '#007979',
            color: '#ffffff',
            customClass: {
                popup: 'rounded-lg border-t-4 border-[#24B1B1] bg-[#007979] text-white',
                title: 'text-white',
                htmlContainer: 'text-white/85',
                confirmButton:
                    'inline-flex h-10 items-center justify-center rounded-md bg-red-600 px-5 text-sm font-black text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-200',
                cancelButton:
                    'mr-2 inline-flex h-10 items-center justify-center rounded-md border border-white/30 bg-white/15 px-5 text-sm font-black text-white transition hover:bg-white/25 focus:outline-none',
            },
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            await categoryService.remove(category.id);
            await loadCategories(true);
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudo eliminar',
                text: error.response?.data?.message || 'Intenta nuevamente.',
                confirmButtonColor: '#24B1B1',
            });
        }
    };

    const handleEditCategory = async (category) => {
        const result = await showCreateCategoryAlert(category);

        if (!result.isConfirmed) {
            return;
        }

        try {
            const updatedCategory = await categoryService.update(category.id, result.value);
            await loadCategories(true);
            showSuccessToast('Categoria actualizada');
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'No se pudo actualizar',
                text: error.response?.data?.message || 'Revisa los datos e intenta nuevamente.',
                confirmButtonColor: '#24B1B1',
            });
        }
    };

    return (
        <div className="space-y-3 text-[#112D4E]">
            <section className="rounded-md border border-[#FFE0C5] bg-[#FFF0E4] p-2.5 shadow-sm">
                <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                    <div className="relative">
                        <Search
                            size={14}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#112D4E]/40"
                            strokeWidth={2.4}
                        />
                        <input
                            type="text"
                            aria-label="Buscar categoria"
                            placeholder="Buscar categoria..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className="h-8 w-full rounded-md border border-[#FFE0C5] bg-white pl-8 pr-2 text-[11px] font-semibold text-[#112D4E] shadow-sm outline-none transition placeholder:text-[#112D4E]/40 focus:border-[#24B1B1] focus:ring-2 focus:ring-[#FFE0C5]"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleCreateCategory}
                        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#007979] px-3 text-[11px] font-black text-white shadow-sm transition hover:bg-[#005e5e]"
                    >
                        <Plus size={14} strokeWidth={2.5} />
                        Nueva categoria
                    </button>
                </div>
            </section>

            <section className="card-hover overflow-hidden rounded-md border border-[#FFE0C5] bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] border-collapse text-left">
                        <thead className="bg-[#FFF0E4] text-[10px] font-black uppercase tracking-wide text-[#112D4E]">
                            <tr>
                                <th className="w-12 px-3 py-2.5">#</th>
                                <th className="px-3 py-2.5">Categoria</th>
                                <th className="px-3 py-2.5">Descripcion</th>
                                <th className="w-24 px-3 py-2.5 text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="table-animated divide-y divide-[#FFE0C5] text-xs">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-4 py-10 text-center text-sm text-[#112D4E]/50">
                                        Cargando categorias...
                                    </td>
                                </tr>
                            ) : categories.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-4 py-10">
                                        <div className="empty-state-enter flex flex-col items-center gap-2 text-center">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0E4]">
                                                <FolderOpen size={22} strokeWidth={1.7} className="text-[#24B1B1]/50" />
                                            </div>
                                            <p className="text-sm font-bold text-[#112D4E]/45">No hay categorias registradas.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                categories.map((category) => (
                                    <tr
                                        key={category.id}
                                        className="bg-white transition hover:bg-[#FFF8F2]"
                                    >
                                        <td className="px-3 py-2.5 font-bold text-[#112D4E]/80">
                                            {category.id}
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <p className="font-black text-[#112D4E]">{category.nombre}</p>
                                            <p className="text-[11px] font-semibold text-[#24B1B1]">
                                                Variante: {category.campo_principal_variante}
                                            </p>
                                        </td>
                                        <td className="px-3 py-2.5 text-[#112D4E]/70">
                                            {category.descripcion || 'Sin descripcion'}
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex justify-center gap-2">
                                                <div className="tooltip-wrap" data-tooltip="Editar">
                                                    <button
                                                        type="button"
                                                        aria-label={`Editar ${category.nombre}`}
                                                        onClick={() => handleEditCategory(category)}
                                                        className="btn-lift flex h-7 w-7 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] hover:border-[#24B1B1] hover:bg-[#FFF8F2]"
                                                    >
                                                        <Edit3 size={13} strokeWidth={2.4} />
                                                    </button>
                                                </div>
                                                <div className="tooltip-wrap" data-tooltip="Eliminar">
                                                    <button
                                                        type="button"
                                                        aria-label={`Eliminar ${category.nombre}`}
                                                        onClick={() => handleDeleteCategory(category)}
                                                        className="btn-lift flex h-7 w-7 items-center justify-center rounded-md border border-red-100 bg-white text-red-600 hover:bg-red-50"
                                                    >
                                                        <Trash2 size={13} strokeWidth={2.4} />
                                                    </button>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-3 border-t border-[#FFE0C5] bg-white px-4 py-2.5 text-xs text-[#112D4E]/65 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        {pagination.total > 0
                            ? `Mostrando ${pagination.from}-${pagination.to} de ${pagination.total} categorias`
                            : 'Mostrando 0 categorias'}
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={loading || pagination.current_page <= 1}
                            onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] transition hover:border-[#24B1B1] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={15} strokeWidth={2.4} />
                        </button>
                        <button className="h-8 w-8 rounded-md border border-[#24B1B1] bg-[#24B1B1] text-xs font-black text-white">
                            {pagination.current_page}
                        </button>
                        <button
                            type="button"
                            disabled={loading || pagination.current_page >= pagination.last_page}
                            onClick={() => setPage((currentPage) => Math.min(pagination.last_page, currentPage + 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#FFE0C5] bg-white text-[#24B1B1] transition hover:border-[#24B1B1] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronRight size={15} strokeWidth={2.4} />
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
