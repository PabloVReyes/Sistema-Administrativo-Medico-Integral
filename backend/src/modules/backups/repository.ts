import { database } from "../../config"
import { PaginationProps } from "../../types";

export const getBackups = async ({ search, take, skip }: PaginationProps) => {
    try {
        const where = {
            ...(search && {

            }),
        };

        const [data, total] = await Promise.all([
            database.backup.findMany({
                where,
                orderBy: {
                    createdAt: "desc",
                },
                ...(take !== undefined && { take }),
                ...(skip !== undefined && { skip }),
            }),
            database.backup.count({ where }),
        ]);

        return { data, total };
    } catch (error) {
        throw new Error("Error al obtener lista de respaldos")
    }
}

interface createBackupProps {
    id: string;
    name: string;
    fileName: string;
    filePath: string;
    startedAt: Date;
    type: "FULL" | "DATABASE" | "FILES";
    status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "VERIFYING" | "VERIFIED" | "RESTORING"
    source: string;
}

export const createBackup = async ({ id, name, fileName, filePath, startedAt, type, status, source }: createBackupProps) => {
    try {
        return await database.backup.create({
            data: {
                id,
                name,
                type,
                status,
                fileName,
                filePath,
                source,
                startedAt
            }
        });
    } catch (error) {
        console.log(error)
        throw new Error("Error al crear un nuevo respaldo")
    }
}

interface updateBackupProps extends Omit<createBackupProps, "name" | "fileName" | "filePath" | "startedAt" | "type" | "source"> {
    id: string;
    fileSize?: number;
    checksum?: string;
    completedAt: Date;
    verifiedAt?: Date;
    duration: number;
    errorMessage?: string;
}

export const updateBackup = async ({ id, fileSize, status, checksum, verifiedAt, duration, completedAt, errorMessage }: updateBackupProps) => {
    try {
        return await database.backup.update({
            where: {
                id
            },
            data: {
                status,
                fileSize: fileSize ?? null,
                checksum: checksum ?? null,
                completedAt,
                verifiedAt: verifiedAt ?? null,
                duration,
                errorMessage: errorMessage ?? null,
            }
        });
    } catch (error) {
        throw new Error("Error al actualizar respaldo")
    }
}