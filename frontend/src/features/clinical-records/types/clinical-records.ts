export interface ClinicalRecord {
    id: string;
    patientId: string;
    paciente: string;
    medico: string;
    area: string;
    fecha: string;
    motivoConsulta: string;
    diagnostico?: string | null;
    tratamiento?: string | null;
    notas?: string | null;
    createdAt: string;
}

export interface ClinicalRecordFilters {
    search?: string;
    patientId?: string;
    page?: number;
    limit?: number;
}

export type CreateClinicalRecordDTO = Omit<
    ClinicalRecord,
    "id" | "createdAt" | "paciente"
>;

export interface ClinicalRecordsPageData {
    data: ClinicalRecord[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}
