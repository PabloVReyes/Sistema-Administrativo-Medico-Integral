import { create } from "zustand";

import type { ReportFilters, ReportType } from "../types/reports";
import {
    getActivityReportApi,
    getAppointmentsReportApi,
    getPatientsReportApi,
} from "../api/reports";
import { isAxiosError } from "axios";

interface ReportsState {
    filters: ReportFilters;

    appointments: any | null;
    patients: any | null;
    activity: any | null;

    isLoading: boolean;
    error: string | null;

    setFilters: (filters: Partial<ReportFilters>) => void;
    fetchAppointmentsReport: () => Promise<void>;
    fetchPatientsReport: () => Promise<void>;
    fetchActivityReport: () => Promise<void>;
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

const initialFilters: ReportFilters = {
    start: "",
    end: "",
    type: "appointments",
};

export const useReportsStore = create<ReportsState>((set, get) => ({
    filters: initialFilters,

    appointments: null,
    patients: null,
    activity: null,

    isLoading: false,
    error: null,

    setFilters: (nextFilters) => {
        set((state) => ({
            filters: { ...state.filters, ...nextFilters },
        }));
    },

    fetchAppointmentsReport: async () => {
        const { filters } = get();

        set({ isLoading: true, error: null });

        try {
            const response = await getAppointmentsReportApi({
                start: filters.start || undefined,
                end: filters.end || undefined,
            });

            set({
                appointments: response.data,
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

    fetchPatientsReport: async () => {
        const { filters } = get();

        set({ isLoading: true, error: null });

        try {
            const response = await getPatientsReportApi({
                start: filters.start || undefined,
                end: filters.end || undefined,
            });

            set({
                patients: response.data,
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

    fetchActivityReport: async () => {
        const { filters } = get();

        set({ isLoading: true, error: null });

        try {
            const response = await getActivityReportApi({
                start: filters.start || undefined,
                end: filters.end || undefined,
            });

            set({
                activity: response.data,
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

    clearError: () => {
        set({ error: null });
    },

    reset: () => {
        set({ filters: initialFilters, appointments: null, patients: null, activity: null, error: null });
    },
}));
