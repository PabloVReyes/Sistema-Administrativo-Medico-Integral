import { create } from "zustand";

import type {
    Appointment,
    AppointmentFilters,
    CreateAppointmentDTO,
    EstadoCita,
    UpdateAppointmentDTO,
} from "../types/appointments";
import {
    cancelAppointmentApi,
    createAppointmentApi,
    deleteAppointmentApi,
    getAppointmentsApi,
    getPatientsForAppointmentApi,
    updateAppointmentApi,
} from "../api/appointments";

import { isAxiosError } from "axios";

interface AppointmentsState {
    appointments: Appointment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    filters: AppointmentFilters;

    patients: { id: string; nombre: string }[];

    isLoading: boolean;
    isSubmitting: boolean;
    error: string | null;

    // Consultas
    fetchAppointments: () => Promise<void>;
    setPage: (page: number) => Promise<void>;
    setLimit: (limit: number) => Promise<void>;
    setFilters: (filters: Partial<AppointmentFilters>) => Promise<void>;

    // Catálogos
    fetchPatients: () => Promise<void>;

    // CRUD
    createAppointment: (data: CreateAppointmentDTO) => Promise<Appointment | null>;
    updateAppointment: (
        id: string,
        data: UpdateAppointmentDTO
    ) => Promise<Appointment | null>;
    cancelAppointment: (id: string) => Promise<boolean>;
    deleteAppointment: (id: string) => Promise<boolean>;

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

    return error instanceof Error ? error.message : "Ocurrió un error inesperado";
};

const initialState = {
    appointments: [] as Appointment[],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    filters: {} as AppointmentFilters,

    patients: [] as { id: string; nombre: string; apellidos: string }[],

    isLoading: false,
    isSubmitting: false,
    error: null as string | null,
};

export const useAppointmentsStore = create<AppointmentsState>((set, get) => ({
    ...initialState,

    // Obtener citas
    fetchAppointments: async () => {
        const { page, limit, filters } = get();

        set({ isLoading: true, error: null });

        try {
            const response = await getAppointmentsApi({
                page,
                limit,
                search: filters.search || undefined,
                estado: filters.estado || undefined,
                medico: filters.medico || undefined,
            });

            const { data, meta } = response.data;

            set({
                appointments: (data as any[]).map((item) => ({
                    ...item,
                    paciente: `${item.patient?.nombre ?? ""} ${
                        item.patient?.apellidos ?? ""
                    }`.trim(),
                })),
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

    // Cambiar página
    setPage: async (page) => {
        const { totalPages } = get();

        if (page < 1 || (totalPages > 0 && page > totalPages)) {
            return;
        }

        set({ page });
        await get().fetchAppointments();
    },

    // Cambiar límite de registros
    setLimit: async (limit) => {
        if (limit < 1) return;

        set({ limit, page: 1 });
        await get().fetchAppointments();
    },

    // Cambiar filtros
    setFilters: async (nextFilters) => {
        set((state) => ({
            filters: { ...state.filters, ...nextFilters },
            page: 1,
        }));
        await get().fetchAppointments();
    },

    // Catálogo de pacientes (para el formulario de cita)
    fetchPatients: async () => {
        set({ isLoading: true });

        try {
            const response = await getPatientsForAppointmentApi({
                page: 1,
                limit: 100,
            });

            const { data } = response.data;

            set({
                patients: (data as any[]).map((p) => ({
                    id: p.id,
                    nombre: `${p.nombre ?? ""}`.trim(),
                })),
                isLoading: false,
            });
        } catch (error) {
            set({
                patients: [],
                isLoading: false,
            });
        }
    },

    // Crear cita
    createAppointment: async (data) => {
        set({ isSubmitting: true, error: null });

        try {
            const response = await createAppointmentApi(data);
            const appointment = response.data?.data ?? response.data;

            set({ isSubmitting: false });
            await get().fetchAppointments();

            return appointment as Appointment;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return null;
        }
    },

    // Actualizar cita
    updateAppointment: async (id, data) => {
        set({ isSubmitting: true, error: null });

        try {
            const response = await updateAppointmentApi(id, data);
            const updatedAppointment = response.data?.data ?? response.data;

            set((state) => ({
                appointments: state.appointments.map((a) =>
                    a.id === id ? updatedAppointment : a
                ),
                isSubmitting: false,
                error: null,
            }));

            return updatedAppointment as Appointment;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return null;
        }
    },

    // Cancelar cita
    cancelAppointment: async (id) => {
        set({ isSubmitting: true, error: null });

        try {
            await cancelAppointmentApi(id);

            set((state) => ({
                appointments: state.appointments.map((a) =>
                    a.id === id
                        ? { ...a, estado: "Cancelada" as EstadoCita }
                        : a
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

    // Eliminar cita
    deleteAppointment: async (id) => {
        set({ isSubmitting: true, error: null });

        try {
            await deleteAppointmentApi(id);

            set((state) => ({
                appointments: state.appointments.filter((a) => a.id !== id),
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

    // Limpiar error
    clearError: () => {
        set({ error: null });
    },

    // Reiniciar store
    reset: () => {
        set(initialState);
    },
}));
