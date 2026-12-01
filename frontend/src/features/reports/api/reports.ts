import { api } from "@/services";
import { ReportFilters, ReportType } from "../types/reports";

export const getAppointmentsReportApi = (filters?: { start?: string; end?: string }) => {
    return api.get("/reports/appointments", { params: filters });
};

export const getPatientsReportApi = (filters?: { start?: string; end?: string }) => {
    return api.get("/reports/patients", { params: filters });
};

export const getActivityReportApi = (filters?: { start?: string; end?: string }) => {
    return api.get("/reports/activity", { params: filters });
};

export const exportReportApi = (type: ReportType, filters?: { start?: string; end?: string }) => {
    return api.get(`/reports/export/${type}`, { params: filters });
};
