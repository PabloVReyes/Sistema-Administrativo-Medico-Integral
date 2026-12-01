import { create } from "zustand";

import type {
    CreateUserDTO,
    UpdateUserDTO,
    User,
    UserFilters,
} from "../types/users";
import {
    createUserApi,
    deactivateUserApi,
    deleteUserApi,
    getDepartmentsApi,
    getRolesApi,
    getUsersApi,
    updateUserApi,
} from "../api/users";
import { isAxiosError } from "axios";

interface UsersState {
    users: User[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    filters: UserFilters;

    roles: { id: string; name: string }[];
    departments: { id: string; nombre: string }[];

    isLoading: boolean;
    isSubmitting: boolean;
    error: string | null;

    fetchUsers: () => Promise<void>;
    setPage: (page: number) => Promise<void>;
    setLimit: (limit: number) => Promise<void>;
    setFilters: (filters: Partial<UserFilters>) => Promise<void>;

    fetchRoles: () => Promise<void>;
    fetchDepartments: () => Promise<void>;

    createUser: (data: CreateUserDTO) => Promise<User | null>;
    updateUser: (id: string, data: UpdateUserDTO) => Promise<User | null>;
    deactivateUser: (id: string) => Promise<boolean>;
    deleteUser: (id: string) => Promise<boolean>;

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

    return error instanceof Error ? error.message : "Ocurrió un error inesperado";
};

const initialState = {
    users: [] as User[],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    filters: {} as UserFilters,

    roles: [] as { id: string; name: string }[],
    departments: [] as { id: string; nombre: string }[],

    isLoading: false,
    isSubmitting: false,
    error: null as string | null,
};

export const useUsersStore = create<UsersState>((set, get) => ({
    ...initialState,

    fetchUsers: async () => {
        const { page, limit, filters } = get();

        set({ isLoading: true, error: null });

        try {
            const response = await getUsersApi({
                page,
                limit,
                search: filters.search || undefined,
            });

            const { data, meta } = response.data;

            set({
                users: data,
                total: meta.total,
                totalPages: meta.totalPages,
                page: meta.page,
                limit: meta.limit,
                isLoading: false,
                error: null,
            });
        } catch (error) {
            set({
                isLoading: false,
                error: getErrorMessage(error),
            });
        }
    },

    setPage: async (page) => {
        const { totalPages } = get();

        if (page < 1 || (totalPages > 0 && page > totalPages)) {
            return;
        }

        set({ page });
        await get().fetchUsers();
    },

    setLimit: async (limit) => {
        if (limit < 1) return;

        set({ limit, page: 1 });
        await get().fetchUsers();
    },

    setFilters: async (nextFilters) => {
        set((state) => ({
            filters: { ...state.filters, ...nextFilters },
            page: 1,
        }));
        await get().fetchUsers();
    },

    fetchRoles: async () => {
        try {
            const response = await getRolesApi();
            const data = response.data?.data ?? response.data;

            set({
                roles: (data as any[]).map((r) => ({
                    id: r.id,
                    name: r.name,
                })),
            });
        } catch {
            set({ roles: [] });
        }
    },

    fetchDepartments: async () => {
        try {
            const response = await getDepartmentsApi();
            const data = response.data?.data ?? response.data;

            set({
                departments: (data as any[]).map((d) => ({
                    id: d.id,
                    nombre: d.nombre,
                })),
            });
        } catch {
            set({ departments: [] });
        }
    },

    createUser: async (data) => {
        set({ isSubmitting: true, error: null });

        try {
            const response = await createUserApi(data);
            const user = response.data?.data ?? response.data;

            set({ isSubmitting: false });
            await get().fetchUsers();

            return user as User;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return null;
        }
    },

    updateUser: async (id, data) => {
        set({ isSubmitting: true, error: null });

        try {
            const response = await updateUserApi(id, data);
            const updatedUser = response.data?.data ?? response.data;

            set((state) => ({
                users: state.users.map((u) => (u.id === id ? updatedUser : u)),
                isSubmitting: false,
                error: null,
            }));

            return updatedUser as User;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return null;
        }
    },

    deactivateUser: async (id) => {
        set({ isSubmitting: true, error: null });

        try {
            await deactivateUserApi(id);

            set((state) => ({
                users: state.users.map((u) =>
                    u.id === id ? { ...u, isActive: false } : u
                ),
                isSubmitting: false,
                error: null,
            }));

            return true;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return false;
        }
    },

    deleteUser: async (id) => {
        set({ isSubmitting: true, error: null });

        try {
            await deleteUserApi(id);

            set((state) => ({
                users: state.users.filter((u) => u.id !== id),
                total: Math.max(0, state.total - 1),
                isSubmitting: false,
                error: null,
            }));

            return true;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return false;
        }
    },

    clearError: () => {
        set({ error: null });
    },

    reset: () => {
        set(initialState);
    },
}));
