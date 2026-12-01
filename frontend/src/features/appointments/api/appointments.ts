import { api } from "@/services";
import { PaginationParams } from "@/types";
import type { AppointmentFilters } from "../types/appointments";

export const getAppointmentsApi = (params?: AppointmentFilters) => {
    return api.get("/appointments", { params });
};

export const getAppointmentApi = (id: string) => {
    return api.get(`/appointments/${id}`);
};

export const createAppointmentApi = (appointment: any) => {
    return api.post("/appointments", appointment);
};

export const updateAppointmentApi = (id: string, appointment: any) => {
    return api.put(`/appointments/${id}`, appointment);
};

export const cancelAppointmentApi = (id: string) => {
    return api.patch(`/appointments/${id}/cancelar`);
};

export const deleteAppointmentApi = (id: string) => {
    return api.delete(`/appointments/${id}`);
};

export const getPatientsForAppointmentApi = (params?: PaginationParams) => {
    return api.get("/patients", { params });
};
