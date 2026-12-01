import { database } from "../../config";

interface SearchResultPatient {
    type: "paciente";
    id: string;
    nombre: string;
    apellidos: string;
    curp?: string | null;
    telefono?: string | null;
}

interface SearchResultAppointment {
    type: "cita";
    id: string;
    paciente: string;
    medico: string;
    fecha: Date;
    hora: string;
    estado: string;
}

interface SearchResultUser {
    type: "usuario";
    id: string;
    nombre: string;
    username: string;
    rol: string;
}

export const searchPatients = async (q: string, limit: number) => {
    try {
        const data = await database.patient.findMany({
            where: {
                OR: [
                    { nombre: { contains: q } },
                    { apellidos: { contains: q } },
                    { curp: { contains: q } },
                    { telefono: { contains: q } },
                    { email: { contains: q } },
                ],
            },
            select: {
                id: true,
                nombre: true,
                apellidos: true,
                curp: true,
                telefono: true,
            },
            take: limit,
            orderBy: {
                createdAt: "desc",
            },
        });

        return data.map((item) => ({
            type: "paciente" as const,
            id: item.id,
            nombre: item.nombre,
            apellidos: item.apellidos ?? "",
            curp: item.curp ?? undefined,
            telefono: item.telefono ?? undefined,
        })) as SearchResultPatient[];
    } catch (error) {
        throw new Error("Error al buscar pacientes");
    }
};

export const searchAppointments = async (q: string, limit: number) => {
    try {
        const data = await database.appointment.findMany({
            where: {
                OR: [
                    { id: { contains: q } },
                    { medico: { contains: q } },
                    { area: { contains: q } },
                    { estado: { contains: q } },
                    {
                        patient: {
                            nombre: { contains: q },
                        },
                    },
                ],
            },
            select: {
                id: true,
                medico: true,
                fecha: true,
                hora: true,
                estado: true,
                patient: {
                    select: { nombre: true, apellidos: true },
                },
            },
            take: limit,
            orderBy: {
                fecha: "desc",
            },
        });

        return data.map((item) => ({
            type: "cita" as const,
            id: item.id,
            paciente: `${item.patient?.nombre ?? ""} ${item.patient?.apellidos ?? ""}`.trim(),
            medico: item.medico,
            fecha: item.fecha,
            hora: item.hora,
            estado: item.estado,
        })) as SearchResultAppointment[];
    } catch (error) {
        throw new Error("Error al buscar citas");
    }
};

export const searchUsers = async (q: string, limit: number) => {
    try {
        const data = await database.user.findMany({
            where: {
                OR: [
                    { name: { contains: q } },
                    { username: { contains: q } },
                    { email: { contains: q } },
                ],
                isActive: true,
            },
            select: {
                id: true,
                name: true,
                username: true,
                roles: {
                    include: {
                        permissions: true,
                    },
                },
            },
            take: limit,
            orderBy: {
                createdAt: "desc",
            },
        });

        return data.map((item) => ({
            type: "usuario" as const,
            id: item.id,
            nombre: item.name,
            username: item.username,
            rol: item.roles.map((r) => r.name).join(", ") ?? "Sin rol",
        })) as SearchResultUser[];
    } catch (error) {
        throw new Error("Error al buscar usuarios");
    }
};
