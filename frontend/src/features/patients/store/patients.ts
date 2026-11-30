import { create } from "zustand";

import type {
    Patient,
    CreatePatientDTO,
    UpdatePatientDTO,
} from "../types";

import { isAxiosError } from "axios";
import { createPatientApi, getPatientsApi } from "../api";

interface PatientsState {
    patients: Patient[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    search: string;
    firstItem: number;
    lastItem: number;

    selectedPatient: Patient | null;

    isLoading: boolean;
    isSubmitting: boolean;
    error: string | null;

    // Consultas
    fetchPatients: () => Promise<void>;
    setPage: (page: number) => Promise<void>;
    setLimit: (limit: number) => Promise<void>;
    setSearch: (search: string) => Promise<void>;
    nextPage: () => Promise<void>;
    previousPage: () => Promise<void>;

    // CRUD
    fetchPatientById: (id: string) => Promise<Patient | null>;
    createPatient: (data: CreatePatientDTO) => Promise<Patient | null>;
    updatePatient: (
        id: string,
        data: UpdatePatientDTO
    ) => Promise<Patient | null>;
    deletePatient: (id: string) => Promise<boolean>;

    // Utilidades
    setSelectedPatient: (patient: Patient | null) => void;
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
    patients: [] as Patient[],
    total: 0,
    page: 2,
    limit: 10,
    totalPages: 0,
    search: "",
    firstItem: 0,
    lastItem: 0,

    selectedPatient: null as Patient | null,

    isLoading: false,
    isSubmitting: false,
    error: null as string | null,
};

export const usePatientsStore = create<PatientsState>((set, get) => ({
    ...initialState,

    // Obtener pacientes
    fetchPatients: async () => {
        const { page, limit, search } = get();

        set({
            isLoading: true,
            error: null,
        });

        try {
            const response = await getPatientsApi({
                page,
                limit,
                search: search || undefined,
            });

            const { data, meta } = response.data;

            set({
                patients: data,
                total: meta.total,
                totalPages: meta.totalPages,
                isLoading: false,
                firstItem: meta.firstItem,
                lastItem: meta.lastItem,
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
        await get().fetchPatients();
    },

    // Cambiar límite de registros
    setLimit: async (limit) => {
        if (limit < 1) return;

        set({ limit, page: 1 });
        await get().fetchPatients();
    },

    // Cambiar búsqueda
    setSearch: async (search) => {
        set({ search, page: 1 });
        await get().fetchPatients();
    },

    // Página siguiente
    nextPage: async () => {
        const { page, totalPages } = get();

        if (page < totalPages) {
            await get().setPage(page + 1);
        }
    },

    // Página anterior
    previousPage: async () => {
        const { page } = get();

        if (page > 1) {
            await get().setPage(page - 1);
        }
    },

    // Obtener paciente por ID
    fetchPatientById: async (id) => {
        set({
            isLoading: true,
            error: null,
        });

        try {
            const response = await patientsApi.getById(id);
            const patient = response.data?.data ?? response.data;

            set({
                selectedPatient: patient,
                isLoading: false,
                error: null,
            });

            return patient;
        } catch (error) {
            set({
                selectedPatient: null,
                isLoading: false,
                error: getErrorMessage(error),
            });

            return null;
        }
    },

    // Crear paciente
    createPatient: async (data) => {
        set({
            isSubmitting: true,
            error: null,
        });

        try {
            const response = await createPatientApi(data);
            const patient = response.data?.data ?? response.data;

            set({ isSubmitting: false });

            await get().fetchPatients();

            return patient;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return null;
        }
    },

    // Actualizar paciente
    updatePatient: async (id, data) => {
        set({
            isSubmitting: true,
            error: null,
        });

        try {
            const response = await patientsApi.update(id, data);
            const updatedPatient = response.data?.data ?? response.data;

            set((state) => ({
                patients: state.patients.map((patient) =>
                    patient.id === id ? updatedPatient : patient
                ),

                selectedPatient:
                    state.selectedPatient?.id === id
                        ? updatedPatient
                        : state.selectedPatient,

                isSubmitting: false,
                error: null,
            }));

            return updatedPatient;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return null;
        }
    },

    // Eliminar paciente
    deletePatient: async (id) => {
        set({
            isSubmitting: true,
            error: null,
        });

        try {
            await patientsApi.delete(id);

            set({ isSubmitting: false });

            await get().fetchPatients();

            return true;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return false;
        }
    },

    // Seleccionar paciente
    setSelectedPatient: (patient) => {
        set({ selectedPatient: patient });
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