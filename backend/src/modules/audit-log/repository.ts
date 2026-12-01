import { database } from "../../config";
import { PaginationProps } from "../../types";

interface FilterProps extends PaginationProps {
    usuario?: string;
    modulo?: string;
    accion?: string;
    resultado?: string;
    start?: string;
    end?: string;
}

export const getAuditLogs = async (filters: FilterProps) => {
    try {
        const {
            usuario,
            modulo,
            accion,
            resultado,
            start,
            end,
            search,
            take,
            skip,
        } = filters;

        const where: any = {
            ...(usuario && { usuario: { contains: usuario } }),
            ...(modulo && { modulo: { contains: modulo } }),
            ...(accion && { accion: { contains: accion } }),
            ...(resultado && { resultado: { contains: resultado } }),
            ...(start || end
                ? {
                      createdAt: {
                          ...(start && { gte: new Date(start) }),
                          ...(end && { lte: new Date(end) }),
                      },
                  }
                : {}),
            ...(search && {
                OR: [
                    { usuario: { contains: search } },
                    { accion: { contains: search } },
                    { modulo: { contains: search } },
                ],
            }),
        };

        const [data, total] = await Promise.all([
            database.auditLog.findMany({
                where,
                orderBy: {
                    createdAt: "desc",
                },
                ...(take !== undefined && { take }),
                ...(skip !== undefined && { skip }),
            }),
            database.auditLog.count({ where }),
        ]);

        return { data, total };
    } catch (error) {
        throw new Error("Error al obtener registros de auditoría");
    }
};

export const getAuditLogSummary = async () => {
    try {
        const [total, exitosos, rechazados, usuariosActivos] =
            await Promise.all([
                database.auditLog.count(),
                database.auditLog.count({ where: { resultado: "Exitoso" } }),
                database.auditLog.count({
                    where: { resultado: { not: "Exitoso" } },
                }),
                database.auditLog.groupBy({
                    by: ["usuario"],
                    _count: { usuario: true },
                }),
            ]);

        return {
            total,
            exitosos,
            rechazados,
            usuariosActivos: usuariosActivos.length,
        };
    } catch (error) {
        throw new Error("Error al obtener resumen de auditoría");
    }
};
