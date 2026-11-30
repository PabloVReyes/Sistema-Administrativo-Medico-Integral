import { api } from "@/services";
import { PaginationParams } from "@/types";

export const getPatientsApi = (params?: PaginationParams) => {
    const data = api.get("/patients", { params });
    return data
}

export const createPatientApi = (patient: any) => api.post("/patient", patient);

export const updatePatientApi = (id: string, patient: any) =>
    api.put(`/patients/${id}`, patient);