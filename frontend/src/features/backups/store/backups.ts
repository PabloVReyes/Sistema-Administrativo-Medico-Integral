import { create } from "zustand";
import { isAxiosError } from "axios";
import {
    createBackupApi,
    getBackupApi
} from "../api";
import { BackupFilters } from "../types";

interface BackupStats {
    total: number;
    completed: number;
    failed: number;
    totalSize: number;
    lastBackup: string | null;
}

interface BackupState {
    backups: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    filters: BackupFilters;

    stats: BackupStats | null;

    isLoading: boolean;
    isLoadingStats: boolean;
    error: string | null;

    // Consultas
    fetchBackups: () => Promise<void>;
    CreateBackup: () => Promise<void>;

    // Paginación
    setPage: (page: number) => Promise<void>;
    setLimit: (limit: number) => Promise<void>;

    // Filtros
    setFilters: (filters: Partial<BackupFilters>) => Promise<void>;

    // Utilidades
    clearError: () => void;
    reset: () => void;
}

const getErrorMessage = (error: unknown): string => {
    if (isAxiosError(error)) {
        return (
            error.response?.data?.message ??
            error.response?.data?.error ??
            (error.response
                ? `Error HTTP ${error.response.status}`
                : "No se pudo conectar con el servidor")
        );
    }

    return error instanceof Error
        ? error.message
        : "Ocurrió un error inesperado";
};

const initialState = {
    backups: [] as any[],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    filters: {} as BackupFilters,

    stats: null as BackupStats | null,

    isLoading: false,
    isLoadingStats: false,
    error: null as string | null,
};

export const useBackupStore = create<BackupState>((set, get) => ({
    ...initialState,

    // Obtener respaldos
    fetchBackups: async () => {
        const { page, limit, filters } = get();

        set({
            isLoading: true,
            error: null,
        });

        try {
            const response = await getBackupApi(filters);

            const { data, meta } = response.data;

            set({
                backups: data ?? [],
                total: meta?.total ?? 0,
                totalPages: meta?.totalPages ?? 0,
                page: meta?.page ?? page,
                limit: meta?.limit ?? limit,
                isLoading: false,
                error: null,
            });
        } catch (error) {
            set({
                backups: [],
                isLoading: false,
                error: getErrorMessage(error),
            });
        }
    },

    // Obtener estadísticas de respaldos
    CreateBackup: async () => {
        set({
            isLoadingStats: true,
            error: null,
        });

        try {
            const response = await createBackupApi();

            set({
                stats: response.data.data ?? response.data,
                isLoadingStats: false,
                error: null,
            });
        } catch (error) {
            set({
                isLoadingStats: false,
                error: getErrorMessage(error),
            });
        }
    },

    // Cambiar página
    setPage: async (page) => {
        const { totalPages } = get();

        if (page < 1 || (totalPages > 0 && page > totalPages)) {
            return;
        }

        set({ page });

        await get().fetchBackups();
    },

    // Cambiar límite
    setLimit: async (limit) => {
        if (limit < 1) return;

        set({
            limit,
            page: 1,
        });

        await get().fetchBackups();
    },

    // Cambiar filtros
    setFilters: async (nextFilters) => {
        set((state) => ({
            filters: {
                ...state.filters,
                ...nextFilters,
            },
            page: 1,
        }));

        await get().fetchBackups();
    },

    // Limpiar error
    clearError: () => {
        set({ error: null });
    },

    // Reiniciar store
    reset: () => {
        set(initialState);
    },
}));