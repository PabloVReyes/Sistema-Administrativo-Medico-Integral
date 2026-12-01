export const PERMISSIONS = {
    // Pacientes
    PATIENTS: {
        READ: "patients.read",
        CREATE: "patients.create",
        UPDATE: "patients.update",
        DELETE: "patients.delete",
    },
    // Expedientes clínicos (resource: "records")
    RECORDS: {
        READ: "records.read",
        CREATE: "records.create",
        UPDATE: "records.update",
    },
    // Citas médicas
    APPOINTMENTS: {
        READ: "appointments.read",
        CREATE: "appointments.create",
        UPDATE: "appointments.update",
        DELETE: "appointments.delete",
    },
    // Usuarios del sistema
    USERS: {
        READ: "users.read",
        CREATE: "users.create",
        UPDATE: "users.update",
        DISABLE: "users.disable",
    },
    // Reportes
    REPORTS: {
        READ: "reports.read",
        EXPORT: "reports.export",
    },
    // Auditoría / registro de actividades
    AUDIT: {
        READ: "audit.read",
    },
    // Búsquedas rápidas
    SEARCH: {
        READ: "search.read",
    },
    // Respaldos
    BACKUPS: {
        READ: "backups.read",
        CREATE: "backups.create",
        RESTORE: "backups.restore",
    },
    // Configuración del sistema
    CONFIGURATIONS: {
        READ: "configurations.read",
    },
    // Roles
    ROLES: {
        READ: "roles.read"
    }
} as const;

export type PermissionName = (typeof PERMISSIONS)[keyof typeof PERMISSIONS][keyof typeof PERMISSIONS[keyof typeof PERMISSIONS]];
