export interface Appointment {
    id: string;
    patientId: string;
    paciente: string;
    medico: string;
    area: string;
    fecha: string;
    hora: string;
    estado: EstadoCita;
    motivo?: string | null;
    observaciones?: string | null;
    createdAt: string;
}

export enum EstadoCita {
    Pendiente = "Pendiente",
    Confirmada = "Confirmada",
    Atendida = "Atendida",
    Cancelada = "Cancelada",
}

export interface AppointmentFilters {
    search?: string;
    estado?: EstadoCita;
    medico?: string;
    page?: number;
    limit?: number;
}

export type CreateAppointmentDTO = Omit<
    Appointment,
    "id" | "createdAt" | "paciente"
> & {
    paciente?: string;
};

export type UpdateAppointmentDTO = Partial<CreateAppointmentDTO>;

export interface AppointmentsPageData {
    data: Appointment[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}
