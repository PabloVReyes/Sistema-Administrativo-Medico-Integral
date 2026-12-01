import { api } from "@/services";
import { PaginationParams } from "@/types";

export const getUsersApi = (params?: UserFilters) => {
    return api.get("/users", { params });
};

export const getUserApi = (id: string) => {
    return api.get(`/users/${id}`);
};

export const createUserApi = (user: any) => {
    return api.post("/users", user);
};

export const updateUserApi = (id: string, user: any) => {
    return api.put(`/users/${id}`, user);
};

export const deactivateUserApi = (id: string) => {
    return api.patch(`/users/${id}/desactivar`);
};

export const deleteUserApi = (id: string) => {
    return api.delete(`/users/${id}`);
};

export const getRolesApi = () => {
    return api.get("/roles");
};

export const getDepartmentsApi = () => {
    return api.get("/departments");
};

interface UserFilters {
    search?: string;
    role?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
}
