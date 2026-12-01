export type SearchItemType = "paciente" | "cita" | "usuario";

export interface SearchItem {
    type: SearchItemType;
    id: string;
    nombre: string;
    subtitle?: string;
    meta?: Record<string, string>;
}

export interface SearchResponse {
    query: string;
    results: {
        pacientes: SearchItem[];
        citas: SearchItem[];
        usuarios: SearchItem[];
    };
    total: number;
}

export interface SearchFilters {
    q: string;
    limit?: number;
}
