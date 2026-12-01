import { getPagination } from "../../utils";
import * as repository from "./repository";

interface listProps {
    page?: number;
    limit?: number;
    search?: string;
}

export const getClinicalRecords = async (dto: listProps) => {
    const { page, search, limit } = dto;

    const { take, skip } = getPagination(page, limit)
    
    const { data, total } = await repository.getClinicalRecords({
        search,
        take,
        skip,
    });

    return {
        data,
        meta: {
            total,
            page: page ?? 1,
            limit: limit ?? (total || 1),
            totalPages: Math.ceil(total / (limit ?? (total || 1))),
        },
    };
};

export const getClinicalRecord = (id: string) =>
    repository.getClinicalRecordById(id);

export const getClinicalRecordsByPatient = (patientId: string) =>
    repository.getClinicalRecordsByPatient(patientId);

interface createProps {
    patientId: string;
    medico: string;
    area: string;
    fecha: Date | string;
    motivoConsulta: string;
    diagnostico?: string;
    tratamiento?: string;
    notas?: string;
}

export const createClinicalRecord = (dto: createProps) =>
    repository.createClinicalRecord(dto);

interface updateProps {
    medico?: string;
    area?: string;
    fecha?: Date | string;
    motivoConsulta?: string;
    diagnostico?: string;
    tratamiento?: string;
    notas?: string;
}

export const updateClinicalRecord = (id: string, dto: updateProps) =>
    repository.updateClinicalRecord(id, dto);
