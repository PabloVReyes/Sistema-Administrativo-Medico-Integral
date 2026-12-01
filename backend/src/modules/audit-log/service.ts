import { getPagination } from "../../utils";
import * as repository from "./repository";

interface Props {
    page?: number;
    limit?: number;
    search?: string;
    usuario?: string;
    modulo?: string;
    accion?: string;
    resultado?: string;
    start?: string;
    end?: string;
}

export const getAuditLogs = async (dto: Props) => {
    const { page, limit } = dto;

    const { take, skip } = getPagination(page, limit)

    const { data, total } = await repository.getAuditLogs({
        ...dto,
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

export const getAuditLogSummary = () => repository.getAuditLogSummary();
