import * as repository from "./repository"
import { buildPaginationMeta, getPagination } from "../../utils";

interface Props {
    page?: number;
    limit?: number;
    search?: string
}

export const getPatients = async (dto: Props) => {
    const { page, search, limit } = dto

    const { take, skip } = getPagination(page, limit)

    const { data, total } = await repository.getPatients({
        search,
        take,
        skip
    })

    return {
        data,
        meta: buildPaginationMeta(total, page, limit)
    }
}

interface postProps {
    nombre: string;
    apPaterno: string;
    apMaterno: string;
    nacimiento: Date;
    sexo: string;
    curp: string;
    telefono: string;
    correo: string;
    calle: string;
    colonia: string;
    municipio: string;
    sangre: string;
    alergias: string;
    emergenciaNombre: string;
    emergenciaTel: string;
}

export const postPatient = async (dto: postProps) => {
    const {nombre, correo, apPaterno, apMaterno, nacimiento, sexo, curp, telefono, calle, colonia, municipio, sangre, alergias, emergenciaNombre, emergenciaTel} = dto
    const fechaNacimiento = new Date(nacimiento)

    const props = {
        nombre,
        apellidos: `${apPaterno} ${apMaterno}`,
        curp,
        fechaNacimiento,
        sexo,
        telefono,
        email: correo,
        direccion: `${calle}, ${colonia}`,
        ciudad: municipio,
        emergenciaNombre,
        emergenciaTelefono: emergenciaTel
    }

    const data = await repository.postPatient(props)
    return data
}