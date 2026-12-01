import { create } from "zustand";

import type {
    ClinicalRecord,
    ClinicalRecordFilters,
    CreateClinicalRecordDTO,
} from "../types/clinical-records";
import {
    createClinicalRecordApi,
    getClinicalRecordsApi,
    getPatientsForRecordApi,
    updateClinicalRecordApi,
} from "../api/clinical-records";
import { isAxiosError } from "axios";

interface ClinicalRecordsState {
    records: ClinicalRecord[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    filters: ClinicalRecordFilters;

    patients: { id: string; nombre: string }[];

    isLoading: boolean;
    isSubmitting: boolean;
    error: string | null;

    fetchRecords: () => Promise<void>;
    setPage: (page: number) => Promise<void>;
    setLimit: (limit: number) => Promise<void>;
    setFilters: (filters: Partial<ClinicalRecordFilters>) => Promise<void>;

    fetchPatients: () => Promise<void>;

    createRecord: (data: CreateClinicalRecordDTO) => Promise<ClinicalRecord | null>;
    updateRecord: (id: string, data: Partial<CreateClinicalRecordDTO>) => Promise<ClinicalRecord | null>;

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
    records: [] as ClinicalRecord[],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    filters: {} as ClinicalRecordFilters,

    patients: [] as { id: string; nombre: string; apellidos: string }[],

    isLoading: false,
    isSubmitting: false,
    error: null as string | null,
};

export const useClinicalRecordsStore = create<ClinicalRecordsState>((set, get) => ({
    ...initialState,

    fetchRecords: async () => {
        const { page, limit, filters } = get();

        set({ isLoading: true, error: null });

        try {
            const response = await getClinicalRecordsApi({
                page,
                limit,
                search: filters.search || undefined,
                patientId: filters.patientId || undefined,
            });

            const { data, meta } = response.data;

            set({
                records: (data as any[]).map((item) => ({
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

    setPage: async (page) => {
        const { totalPages } = get();

        if (page < 1 || (totalPages > 0 && page > totalPages)) {
            return;
        }

        set({ page });
        await get().fetchRecords();
    },

    setLimit: async (limit) => {
        if (limit < 1) return;

        set({ limit, page: 1 });
        await get().fetchRecords();
    },

    setFilters: async (nextFilters) => {
        set((state) => ({
            filters: { ...state.filters, ...nextFilters },
            page: 1,
        }));
        await get().fetchRecords();
    },

    fetchPatients: async () => {
        set({ isLoading: true });

        try {
            const response = await getPatientsForRecordApi({
                page: 1,
                limit: 200,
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

    createRecord: async (data) => {
        set({ isSubmitting: true, error: null });

        try {
            const response = await createClinicalRecordApi(data);
            const record = response.data?.data ?? response.data;

            set({ isSubmitting: false });
            await get().fetchRecords();

            return record as ClinicalRecord;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return null;
        }
    },

    updateRecord: async (id, data) => {
        set({ isSubmitting: true, error: null });

        try {
            const response = await updateClinicalRecordApi(id, data);
            const updatedRecord = response.data?.data ?? response.data;

            set((state) => ({
                records: state.records.map((r) => (r.id === id ? updatedRecord : r)),
                isSubmitting: false,
                error: null,
            }));

            return updatedRecord as ClinicalRecord;
        } catch (error) {
            set({
                isSubmitting: false,
                error: getErrorMessage(error),
            });

            return null;
        }
    },

    clearError: () => {
        set({ error: null });
    },

    reset: () => {
        set(initialState);
    },
}));
