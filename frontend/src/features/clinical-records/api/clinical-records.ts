import { api } from "@/services";
import type { ClinicalRecordFilters } from "../types/clinical-records";

export const getClinicalRecordsApi = (params?: ClinicalRecordFilters) => {
    return api.get("/clinical-records", { params });
};

export const getClinicalRecordApi = (id: string) => {
    return api.get(`/clinical-records/${id}`);
};

export const getClinicalRecordsByPatientApi = (patientId: string) => {
    return api.get(`/clinical-records/patient/${patientId}`);
};

export const createClinicalRecordApi = (record: any) => {
    return api.post("/clinical-records", record);
};

export const updateClinicalRecordApi = (id: string, record: any) => {
    return api.put(`/clinical-records/${id}`, record);
};

export const getPatientsForRecordApi = (params?: { page?: number; limit?: number; search?: string }) => {
    return api.get("/patients", { params });
};
