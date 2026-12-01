import { getPagination } from "../../utils";
import * as repository from "./repository";

interface listProps {
    page?: number;
    limit?: number;
    search?: string;
}

export const getAppointments = async (dto: listProps) => {
    const { page, search, limit } = dto;

    const { take, skip } = getPagination(page, limit)

    const { data, total } = await repository.getAppointments({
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

export const getAppointment = (id: string) => repository.getAppointmentById(id);

interface createProps {
    patientId: string;
    medico: string;
    area: string;
    fecha: Date | string;
    hora: string;
    estado?: string;
    motivo?: string;
    observaciones?: string;
}

export const createAppointment = (dto: createProps) =>
    repository.createAppointment(dto);

interface updateProps {
    medico?: string;
    area?: string;
    fecha?: Date | string;
    hora?: string;
    estado?: string;
    motivo?: string;
    observaciones?: string;
}

export const updateAppointment = (id: string, dto: updateProps) =>
    repository.updateAppointment(id, dto);

export const cancelAppointment = (id: string) =>
    repository.cancelAppointment(id);

export const removeAppointment = (id: string) =>
    repository.deleteAppointment(id);
