export interface Patient {
    id: string;
    nombre: string;
    apellidos: string;
    curp: string;
    rfc: string;
    fechaNacimiento: Date;
    sexo: Sexo;
    telefono: string;
    email: string;
    direccion: string;
    ciudad: string;
    codigoPostal: string;
    emergenciaNombre: string;
    emergenciaTelefono: string;
    estado: Estado;
    fechaRegistro: Date;
    createdAt: Date;
    updatedAt: Date;
}

export enum Estado {
    Activo = "Activo",
}

export enum Sexo {
    Femenino = "Femenino",
    Masculino = "Masculino",
}


export type CreatePatientDTO = Omit<
    Patient,
    "id" | "createdAt" | "updatedAt"
>;

export type UpdatePatientDTO = Partial<CreatePatientDTO>;