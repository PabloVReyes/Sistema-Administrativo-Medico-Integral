import { database } from "../../config";
import { PaginationProps } from "../../types";

export const getClinicalRecords = async ({ take, search, skip }: PaginationProps) => {
    try {
        const where = {
            ...(search && {
                OR: [
                    { id: { contains: search } },
                    { medico: { contains: search } },
                    { area: { contains: search } },
                    { motivoConsulta: { contains: search } },
                    { diagnostico: { contains: search } },
                    {
                        patient: {
                            nombre: { contains: search },
                        },
                    },
                    {
                        patient: {
                            apellidos: { contains: search },
                        },
                    },
                ],
            }),
        };

        const [data, total] = await Promise.all([
            database.clinicalRecord.findMany({
                where,
                include: {
                    patient: {
                        select: {
                            id: true,
                            nombre: true,
                            apellidos: true,
                            curp: true,
                            fechaNacimiento: true,
                        },
                    },
                },
                orderBy: {
                    fecha: "desc",
                },
                ...(take !== undefined && { take }),
                ...(skip !== undefined && { skip }),
            }),
            database.clinicalRecord.count({ where }),
        ]);

        return { data, total };
    } catch (error) {
        throw new Error("Error al obtener expedientes clínicos");
    }
};

export const getClinicalRecordById = async (id: string) => {
    try {
        return await database.clinicalRecord.findUnique({
            where: { id },
            include: {
                patient: {
                    select: {
                        id: true,
                        nombre: true,
                        apellidos: true,
                        curp: true,
                        telefono: true,
                        email: true,
                        fechaNacimiento: true,
                    },
                },
            },
        });
    } catch (error) {
        throw new Error("Error al obtener el expediente clínico");
    }
};

export const getClinicalRecordsByPatient = async (patientId: string) => {
    try {
        return await database.clinicalRecord.findMany({
            where: { patientId },
            orderBy: {
                fecha: "desc",
            },
        });
    } catch (error) {
        throw new Error("Error al obtener expedientes del paciente");
    }
};

interface createClinicalRecordProps {
    patientId: string;
    medico: string;
    area: string;
    fecha: Date | string;
    motivoConsulta: string;
    diagnostico?: string;
    tratamiento?: string;
    notas?: string;
}

export const createClinicalRecord = async (props: createClinicalRecordProps) => {
    try {
        const patient = await database.patient.findUnique({
            where: { id: props.patientId },
        });

        if (!patient) {
            throw new Error("El paciente especificado no existe");
        }

        return await database.clinicalRecord.create({
            data: {
                patientId: props.patientId,
                medico: props.medico,
                area: props.area,
                fecha: new Date(props.fecha),
                motivoConsulta: props.motivoConsulta,
                diagnostico: props.diagnostico ?? null,
                tratamiento: props.tratamiento ?? null,
                notas: props.notas ?? null,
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
            error instanceof Error ? error.message : "Error al crear el expediente clínico"
        );
    }
};

interface updateClinicalRecordProps {
    medico?: string;
    area?: string;
    fecha?: Date | string;
    motivoConsulta?: string;
    diagnostico?: string;
    tratamiento?: string;
    notas?: string;
}

export const updateClinicalRecord = async (
    id: string,
    props: updateClinicalRecordProps
) => {
    try {
        return await database.clinicalRecord.update({
            where: { id },
            data: {
                ...(props.medico !== undefined && { medico: props.medico }),
                ...(props.area !== undefined && { area: props.area }),
                ...(props.fecha !== undefined && { fecha: new Date(props.fecha) }),
                ...(props.motivoConsulta !== undefined && {
                    motivoConsulta: props.motivoConsulta,
                }),
                ...(props.diagnostico !== undefined && {
                    diagnostico: props.diagnostico,
                }),
                ...(props.tratamiento !== undefined && {
                    tratamiento: props.tratamiento,
                }),
                ...(props.notas !== undefined && { notas: props.notas }),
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
        throw new Error("Error al actualizar el expediente clínico");
    }
};
