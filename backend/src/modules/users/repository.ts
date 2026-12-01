import { database } from "../../config";
import { PaginationProps } from "../../types";

export const getUsers = async ({ take, search, skip }: PaginationProps) => {
    try {
        const where = {
            ...(search && {
                OR: [
                    { id: { contains: search } },
                    { name: { contains: search } },
                    { username: { contains: search } },
                    { email: { contains: search } },
                ],
            }),
        };

        const [data, total] = await Promise.all([
            database.user.findMany({
                where,
                include: {
                    roles: {
                        include: {
                            permissions: true,
                        },
                    },
                    department: true,
                },
                orderBy: {
                    createdAt: "desc",
                },
                ...(take !== undefined && { take }),
                ...(skip !== undefined && { skip }),
            }),
            database.user.count({ where }),
        ]);

        return { data, total };
    } catch (error) {
        console.log(error)
        throw new Error("Error al obtener usuarios");
    }
};

export const getUserByUsername = async (username: string) => {
    try {
        return await database.user.findUnique({
            where: { username },
            include: {
                roles: {
                    include: {
                        permissions: true,
                    },
                },
                department: true,
            },
        });
    } catch (error) {
        throw new Error("Error al obtener el usuario");
    }
};

export const getUserById = async (id: string) => {
    try {
        return await database.user.findUnique({
            where: { id },
            include: {
                roles: {
                    include: {
                        permissions: true,
                    },
                },
                department: true,
            },
        });
    } catch (error) {
        throw new Error("Error al obtener el usuario");
    }
};

interface createUserProps {
    name: string;
    username: string;
    email?: string;
    passwordHash: string;
    roleIds: string[];
    departmentId?: string;
    isActive?: boolean;
}

export const createUser = async (props: createUserProps) => {
    try {
        return await database.user.create({
            data: {
                name: props.name,
                username: props.username,
                email: props.email ?? null,
                passwordHash: props.passwordHash,
                isActive: props.isActive ?? true,
                ...(props.departmentId && {
                    department: { connect: { id: props.departmentId } },
                }),
                roles: {
                    connect: props.roleIds.map((id) => ({ id })),
                },
            },
            include: {
                roles: {
                    include: {
                        permissions: true,
                    },
                },
            },
        });
    } catch (error) {
        throw new Error(
            error instanceof Error ? error.message : "Error al crear el usuario"
        );
    }
};

interface updateUserProps {
    name?: string;
    username?: string;
    email?: string;
    passwordHash?: string;
    roleIds?: string[];
    departmentId?: string;
    isActive?: boolean;
}

export const updateUser = async (id: string, props: updateUserProps) => {
    try {
        return await database.user.update({
            where: { id },
            data: {
                ...(props.name !== undefined && { name: props.name }),
                ...(props.passwordHash !== undefined && { passwordHash: props.passwordHash }),
                ...(props.username !== undefined && { username: props.username }),
                ...(props.email !== undefined && { email: props.email }),
                ...(props.isActive !== undefined && { isActive: props.isActive }),
                ...(props.roleIds !== undefined && {
                    roles: {
                        set: props.roleIds.map((id) => ({ id })),
                    },
                }),
            },
            include: {
                roles: {
                    include: {
                        permissions: true,
                    },
                },
            },
        });
    } catch (error) {
        console.log(error)
        throw new Error("Error al actualizar el usuario");
    }
};

export const disableUser = async (id: string) => {
    try {
        return await database.user.update({
            where: { id },
            data: { isActive: false },
        });
    } catch (error) {
        throw new Error("Error al desactivar el usuario");
    }
};

export const deleteUser = async (id: string) => {
    try {
        return await database.user.delete({ where: { id } });
    } catch (error) {
        throw new Error("Error al eliminar el usuario");
    }
};


