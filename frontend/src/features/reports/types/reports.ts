export type ReportType = "appointments" | "patients" | "activity";

export interface ReportFilters {
    start?: string;
    end?: string;
    type: ReportType;
}

export interface ReportStat {
    label: string;
    value: string;
}

export interface AppointmentsReport {
    total: number;
    byEstado: { estado: string; total: number }[];
    byArea: { area: string; total: number }[];
    topMedicos: { medico: string; total: number }[];
}

export interface PatientsReport {
    total: number;
    byEstado: { estado: string; total: number }[];
    porMes: { fecha: string; total: number }[];
}

export interface ActivityReport {
    total: number;
    byResultado: { resultado: string; total: number }[];
    byModulo: { modulo: string; total: number }[];
    topUsuarios: { usuario: string; total: number }[];
}
