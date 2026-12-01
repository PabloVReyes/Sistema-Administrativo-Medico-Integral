import { comparePassword, generateToken, getPagination } from "../../utils";
import * as repository from "./repository";
import bcrypt from "bcrypt";

interface listProps {
    page?: number;
    limit?: number;
    search?: string;
}

export const getUsers = async (dto: listProps) => {
    const { page, search, limit } = dto;

    const { take, skip } = getPagination(page, limit)

    const { data, total } = await repository.getUsers({
        search,
        take,
        skip,
    });

    return {
        data,
        meta: {
            total,
            page: page ?? 1,
            limit: limit ?? (total || 1),
            totalPages: Math.ceil(total / (limit ?? (total || 1))),
        },
    };
};

export const getUser = (id: string) => repository.getUserById(id);

interface createProps {
    name: string;
    username: string;
    email?: string;
    password: string;
    roleIds: string[];
    departmentId?: string;
    isActive?: boolean;
}

export const createUser = async (dto: createProps) => {
    // Se deja el hashing de contraseña en la capa de servicio para mantener
    // el repositorio centrado en acceso a datos.
    const { password, ...rest } = dto;

    const passwordHash = await bcrypt.hash(password, 12)

    return await repository.createUser({
        ...rest,
        passwordHash,
    });
};

export const updateUser = (id: string, dto: any) =>
    repository.updateUser(id, dto);

export const setUserPassword = async (id: string, password: string) => {
    const user = await repository.getUserById(id);
    if (!user) {
        throw new Error("Usuario no encontrado");
    }

    const passwordHash = await bcrypt.hash(password, 12)

    return await repository.updateUser(id, { passwordHash });
};

export const activateUser = (id: string) =>
    repository.updateUser(id, { isActive: true });

export const deactivateUser = (id: string) =>
    repository.disableUser(id);

export const removeUser = (id: string) => repository.deleteUser(id);

export const loginUser = async (username: string, password: string) => {
    const user = await repository.getUserByUsername(username);
    if (!user) {
        throw new Error("Usuario no encontrado");
    }

    const valid = await comparePassword({
        password,
        hash: user.passwordHash,
    });

    if (!valid) {
        throw new Error("Credenciales inválidas");
    }

    const permissions = user.roles.flatMap((r) =>
        r.permissions.map((p) => p.name)
    );
    const roles = user.roles.map((r) => r.name);

    const token = generateToken({
        id: user.id,
        username: user.username,
        roles,
        permissions,
    });

    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            name: user.name,
            roles,
            permissions,
        },
    };
};
