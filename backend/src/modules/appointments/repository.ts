import { database } from "../../config";
import { PaginationProps } from "../../types";

export const getAppointments = async ({ take, search, skip }: PaginationProps) => {
    try {
        const where = {
            ...(search && {
                OR: [
                    { id: { contains: search } },
                    { medico: { contains: search } },
                    { area: { contains: search } },
                    { estado: { contains: search } },
                    {
                        patient: {
                            nombre: { contains: search },
                        },
                    },
                ],
            }),
        };

        const [data, total] = await Promise.all([
            database.appointment.findMany({
                where,
                include: {
                    patient: {
                        select: {
                            id: true,
                            nombre: true,
                            apellidos: true,
                            telefono: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
                ...(take !== undefined && { take }),
                ...(skip !== undefined && { skip }),
            }),
            database.appointment.count({ where }),
        ]);

        return { data, total };
    } catch (error) {
        throw new Error("Error al obtener citas");
    }
};

export const getAppointmentById = async (id: string) => {
    try {
        return await database.appointment.findUnique({
            where: { id },
            include: {
                patient: {
                    select: {
                        id: true,
                        nombre: true,
                        apellidos: true,
                        curp: true,
                        telefono: true,
                    },
                },
            },
        });
    } catch (error) {
        throw new Error("Error al obtener la cita");
    }
};

interface createAppointmentProps {
    patientId: string;
    medico: string;
    area: string;
    fecha: Date | string;
    hora: string;
    estado?: string;
    motivo?: string;
    observaciones?: string;
}

export const createAppointment = async (props: createAppointmentProps) => {
    try {
        const { patientId } = props;

        const patient = await database.patient.findUnique({
            where: { id: patientId },
        });

        if (!patient) {
            throw new Error("El paciente especificado no existe");
        }

        return await database.appointment.create({
            data: {
                patientId,
                medico: props.medico,
                area: props.area,
                fecha: new Date(props.fecha),
                hora: props.hora,
                estado: props.estado ?? "Pendiente",
                motivo: props.motivo ?? null,
                observaciones: props.observaciones ?? null,
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        nombre: true,
                        apellidos: true,
                    },
                },
            },
        });
    } catch (error) {
        throw new Error(
            error instanceof Error ? error.message : "Error al crear la cita"
        );
    }
};

interface updateAppointmentProps {
    medico?: string;
    area?: string;
    fecha?: Date | string;
    hora?: string;
    estado?: string;
    motivo?: string;
    observaciones?: string;
}

export const updateAppointment = async (id: string, props: updateAppointmentProps) => {
    try {
        return await database.appointment.update({
            where: { id },
            data: {
                ...(props.medico !== undefined && { medico: props.medico }),
                ...(props.area !== undefined && { area: props.area }),
                ...(props.fecha !== undefined && { fecha: new Date(props.fecha) }),
                ...(props.hora !== undefined && { hora: props.hora }),
                ...(props.estado !== undefined && { estado: props.estado }),
                ...(props.motivo !== undefined && { motivo: props.motivo }),
                ...(props.observaciones !== undefined && {
                    observaciones: props.observaciones,
                }),
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        nombre: true,
                        apellidos: true,
                    },
                },
            },
        });
    } catch (error) {
        throw new Error("Error al actualizar la cita");
    }
};

export const cancelAppointment = async (id: string) => {
    try {
        return await database.appointment.update({
            where: { id },
            data: {
                estado: "Cancelada",
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        nombre: true,
                        apellidos: true,
                    },
                },
            },
        });
    } catch (error) {
        throw new Error("Error al cancelar la cita");
    }
};

export const deleteAppointment = async (id: string) => {
    try {
        return await database.appointment.delete({
            where: { id },
        });
    } catch (error) {
        throw new Error("Error al eliminar la cita");
    }
};
