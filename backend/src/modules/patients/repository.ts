import { database } from "../../config"
import { PaginationProps } from "../../types"

export const getPatients = async ({ take, search, skip }: PaginationProps) => {
    try {
        const where = {
            ...(search && {
                OR: [
                    { nombre: { contains: search } },
                    { apellidos: { contains: search } },
                    { curp: { contains: search } },
                    { rfc: { contains: search } },
                    { telefono: { contains: search } },
                    { email: { contains: search } },
                    { id: { contains: search } },
                ]
            })
        }

        const [data, total] = await Promise.all([
            database.patient.findMany({
                where,
                orderBy: {
                    createdAt: "desc"
                },
                ...(take !== undefined && { take }),
                ...(skip !== undefined && { skip }),
            }),
            database.patient.count({ where })
        ])

        return { data, total }
    } catch (error) {
        throw new Error("Error al obtener pacientes")
    }
}

interface postProps {
    nombre: string;
    apellidos: string;
    curp: string;
    fechaNacimiento: Date;
    sexo: string;
    telefono: string;
    email: string;
    direccion: string;
    ciudad: string;
    emergenciaNombre: string;
    emergenciaTelefono: string;
}

export const postPatient = async ({
    nombre,
    apellidos,
    curp,
    fechaNacimiento,
    sexo,
    telefono,
    email,
    direccion,
    ciudad,
    emergenciaNombre,
    emergenciaTelefono
}: postProps) => {
    try {
        return database.patient.create({
            data: {
                nombre,
                apellidos,
                curp,
                fechaNacimiento,
                sexo,
                telefono,
                direccion,
                ciudad,
                emergenciaNombre,
                email,
                emergenciaTelefono
            }
        })
    } catch (error) {
        throw new Error("Error al registrar el paciente")
    }
}