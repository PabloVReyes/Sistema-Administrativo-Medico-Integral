import { database } from "../../config";

interface DateRange {
    start?: Date;
    end?: Date;
}

export const getAppointmentsSummary = async (range: DateRange) => {
    try {
        const where: any = {};

        if (range.start || range.end) {
            where.fecha = {};
            if (range.start) where.fecha.gte = range.start;
            if (range.end) where.fecha.lte = range.end;
        }

        const [total, byEstado, byArea, byMedico] = await Promise.all([
            database.appointment.count({ where }),
            database.appointment.groupBy({
                by: ["estado"],
                where,
                _count: { estado: true },
            }),
            database.appointment.groupBy({
                by: ["area"],
                where,
                _count: { area: true },
            }),
            database.appointment.groupBy({
                by: ["medico"],
                where,
                _count: { medico: true },
                orderBy: {
                    _count: { medico: "desc" },
                },
                take: 10,
            }),
        ]);

        return {
            total,
            byEstado: byEstado.map((item) => ({
                estado: item.estado,
                total: item._count.estado,
            })),
            byArea: byArea.map((item) => ({
                area: item.area,
                total: item._count.area,
            })),
            topMedicos: byMedico.map((item) => ({
                medico: item.medico,
                total: item._count.medico,
            })),
        };
    } catch (error) {
        throw new Error("Error al generar reporte de citas");
    }
};

export const getPatientsSummary = async (range: DateRange) => {
    try {
        const where: any = {};

        if (range.start || range.end) {
            where.fechaRegistro = {};
            if (range.start) where.fechaRegistro.gte = range.start;
            if (range.end) where.fechaRegistro.lte = range.end;
        }

        const [total, byEstado, porMes] = await Promise.all([
            database.patient.count({ where }),
            database.patient.groupBy({
                by: ["estado"],
                where,
                _count: { estado: true },
            }),
            database.patient.groupBy({
                by: ["fechaRegistro"],
                where,
                _count: { id: true },
            }),
        ]);

        return {
            total,
            byEstado: byEstado.map((item) => ({
                estado: item.estado,
                total: item._count.estado,
            })),
            porMes: porMes.map((item) => ({
                fecha: item.fechaRegistro,
                total: item._count.id,
            })),
        };
    } catch (error) {
        throw new Error("Error al generar reporte de pacientes");
    }
};

export const getActivitySummary = async (range: DateRange) => {
    try {
        const where: any = {};

        if (range.start || range.end) {
            where.createdAt = {};
            if (range.start) where.createdAt.gte = range.start;
            if (range.end) where.createdAt.lte = range.end;
        }

        const [total, byResultado, byModulo, topUsuarios] = await Promise.all([
            database.auditLog.count({ where }),
            database.auditLog.groupBy({
                by: ["resultado"],
                where,
                _count: { resultado: true },
            }),
            database.auditLog.groupBy({
                by: ["modulo"],
                where,
                _count: { modulo: true },
            }),
            database.auditLog.groupBy({
                by: ["usuario"],
                where,
                _count: { usuario: true },
                orderBy: {
                    _count: { usuario: "desc" },
                },
                take: 10,
            }),
        ]);

        return {
            total,
            byResultado: byResultado.map((item) => ({
                resultado: item.resultado,
                total: item._count.resultado,
            })),
            byModulo: byModulo.map((item) => ({
                modulo: item.modulo,
                total: item._count.modulo,
            })),
            topUsuarios: topUsuarios.map((item) => ({
                usuario: item.usuario,
                total: item._count.usuario,
            })),
        };
    } catch (error) {
        throw new Error("Error al generar reporte de actividad");
    }
};
