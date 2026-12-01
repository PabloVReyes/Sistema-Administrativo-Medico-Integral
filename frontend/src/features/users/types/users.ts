export interface Department {
    id: string;
    nombre: string;
    descripcion?: string | null;
}

export interface Role {
    id: string;
    name: string;
    description?: string | null;
}

export interface User {
    id: string;
    name: string;
    username: string;
    email?: string | null;
    roles: Role[];
    permissions: string[];
    department?: Department | null;
    isActive: boolean;
    lastLogin?: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface UserFilters {
    search?: string;
    role?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
}

export type CreateUserDTO = Omit<
    User,
    "id" | "createdAt" | "updatedAt" | "permissions" | "roles"
> & {
    password: string;
    roleIds: string[];
    departmentId?: string;
};

export type UpdateUserDTO = Partial<
    Omit<CreateUserDTO, "password" | "roleIds">
> & { roleIds?: string[] };

export interface UsersPageData {
    data: User[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}
