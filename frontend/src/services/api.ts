import axios from "axios";

interface PersistedAuth {
    state?: {
        user?: {
            roles?: string[];
            permissions?: string[];
        } | null;
        token?: string | null;
    };
}

const getAuthData = () => {
    try {
        const persisted = localStorage.getItem("sami-auth");
        if (!persisted) return null;
        const parsed: PersistedAuth = JSON.parse(persisted);
        return parsed.state ?? null;
    } catch {
        return null;
    }
};

export const api = axios.create({
    baseURL: "http://localhost:3000/api",
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(
    (config) => {
        const auth = getAuthData();

        if (auth?.token) {
            config.headers.Authorization = `Bearer ${auth.token}`;
        }

        if (auth?.user?.roles) {
            config.headers["X-User-Roles"] =
                auth.user.roles.join(",");
        }

        if (auth?.user?.permissions) {
            config.headers["X-User-Permissions"] =
                auth.user.permissions.join(",");
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            console.error("API Error:", {
                status: error.response.status,
                url: error.config?.url,
                data: error.response.data,
            });
        } else {
            console.error("Network Error:", error.message);
        }

        return Promise.reject(error);
    }
);

export const getMeApi = () => api.get("/auth/me");

export const logoutApi = () => api.post("/logout");

// Patients APIs


// Appointments APIs
export const getAppointmentsApi = () => api.get("/appointments");
export const createAppointmentApi = (appt: any) => api.post("/appointments", appt);
export const updateAppointmentApi = (id: string, appt: any) =>
    api.put(`/appointments/${id}`, appt);

// Users APIs
export const getUsersApi = () => api.get("/users");
export const createUserApi = (user: any) => api.post("/users", user);
export const updateUserApi = (id: string, user: any) => api.put(`/users/${id}`, user);
export const deleteUserApi = (id: string) => api.delete(`/users/${id}`);

// Roles APIs
export const getRolesApi = () => api.get("/roles");

// Clinical Record APIs
export const getClinicalRecordsApi = () => api.get("/clinicalrecords");

// Departments
export const getDepartmentsApi = () => api.get("/departments");

// Audit log (registro de actividades)
export const getAuditLogsApi = (params?: any) => api.get("/audit-logs", { params });
export const getAuditLogSummaryApi = () => api.get("/audit-logs/summary");

// Backups (respaldos)
export const getBackupsApi = (params?: any) => api.get("/backups", { params });
export const getBackupConfigApi = () => api.get("/backups/config");
export const saveBackupConfigApi = (config: any) => api.put("/backups/config", config);
export const createBackupApi = (data: any) => api.post("/backups", data);