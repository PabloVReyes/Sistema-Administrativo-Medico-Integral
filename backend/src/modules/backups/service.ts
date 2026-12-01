import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { createGunzip } from 'node:zlib';
import { createReadStream, createWriteStream } from 'node:fs';
import { dumpDatabaseToGzip, spawnMysqlImport } from './utils/backup.executor';
import { encryptCompressedFile, decryptBackupToFile, sha256File, verifyFileChecksum } from './utils/backup.crypto';
import { database } from '../../config';
import * as repository from "./repository"
import { PaginationProps } from '../../types';
import { buildPaginationMeta, getPagination } from '../../utils';

const BACKUP_DIR = process.env.BACKUP_DIR || '../backups';

interface getBackupsProps {
    page?: number;
    limit?: number;
    search?: string;
}

export const getBackups = async (dto: getBackupsProps) => {
    const { page, search, limit } = dto;

    const { take, skip } = getPagination(page, limit)

    const { data, total } = await repository.getBackups({
        search,
        take,
        skip
    })

    return {
        data,
        meta: buildPaginationMeta(total, page, limit)
    }
}

export const createBackup = async (createdById?: string, name?: string) => {
    await fs.mkdir(BACKUP_DIR, { recursive: true, mode: 0o700 });
    const id = randomUUID();
    const safeName = (name || `SAMI_${new Date().toISOString().replace(/[:.]/g, '-')}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
    const fileName = `${safeName}_${id}.sami.enc`;
    const finalPath = path.join(BACKUP_DIR, fileName);
    const tempGzip = path.join(os.tmpdir(), `${id}.sql.gz`);
    const startedAt = new Date();

    await repository.createBackup({
        id,
        name: safeName,
        fileName,
        filePath: finalPath,
        startedAt,
        type: "DATABASE",
        status: "RUNNING",
        source: "MANUAL"
    })

    try {
        await dumpDatabaseToGzip(tempGzip);
        await encryptCompressedFile(tempGzip, finalPath);
        const stat = await fs.stat(finalPath);
        const checksum = await sha256File(finalPath);
        const completedAt = new Date();

        return await repository.updateBackup({
            id,
            status: 'VERIFIED',
            fileSize: Number(stat.size),
            checksum,
            completedAt,
            verifiedAt: completedAt,
            duration: completedAt.getTime() - startedAt.getTime()
        })
    } catch (err) {
        await fs.rm(finalPath, { force: true }).catch(() => undefined);
        const message = err instanceof Error ? err.message : 'Error desconocido al crear respaldo';

        await repository.updateBackup({
            id,
            status: "FAILED",
            errorMessage: message,
            completedAt: new Date(),
            duration: Date.now() - startedAt.getTime()
        })

        throw err;
    }
}
// export class BackupService {
//     
//     async stats() {
//         const [count, completed, latest, totalBytes] = await Promise.all([
//             database.backup.count(), database.backup.count({ where: { status: 'COMPLETED' } }),
//             database.backup.findFirst({ orderBy: { createdAt: 'desc' } }),
//             database.backup.aggregate({ _sum: { fileSize: true }, where: { status: { in: ['COMPLETED', 'VERIFIED'] } } }),
//         ]);
//         return { total: count, completed, latest: latest ? { ...latest, fileSize: latest.fileSize?.toString() ?? null } : null, storageBytes: totalBytes._sum.fileSize?.toString() ?? '0' };
//     }
//     async create(createdById?: string, name?: string) {
//         await fs.mkdir(BACKUP_DIR, { recursive: true, mode: 0o700 });
//         const id = randomUUID();
//         const safeName = (name || `SAMI_${new Date().toISOString().replace(/[:.]/g, '-')}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
//         const fileName = `${safeName}_${id}.sami.enc`;
//         const finalPath = path.join(BACKUP_DIR, fileName);
//         const tempGzip = path.join(os.tmpdir(), `${id}.sql.gz`);
//         const startedAt = new Date();
//         const record = await prisma.backup.create({ data: { id, name: safeName, type: 'DATABASE', status: 'RUNNING', fileName, filePath: finalPath, source: 'MANUAL', createdById: createdById || undefined, startedAt } });
//         try {
//             await dumpDatabaseToGzip(tempGzip);
//             await encryptCompressedFile(tempGzip, finalPath);
//             const stat = await fs.stat(finalPath);
//             const checksum = await sha256File(finalPath);
//             const completedAt = new Date();
//             return await prisma.backup.update({ where: { id }, data: { status: 'VERIFIED', fileSize: BigInt(stat.size), checksum, completedAt, verifiedAt: completedAt, duration: completedAt.getTime() - startedAt.getTime() } });
//         } catch (err) {
//             await fs.rm(finalPath, { force: true }).catch(() => undefined);
//             const message = err instanceof Error ? err.message : 'Error desconocido al crear respaldo';
//             await prisma.backup.update({ where: { id }, data: { status: 'FAILED', errorMessage: message, completedAt: new Date(), duration: Date.now() - startedAt.getTime() } });
//             throw err;
//         } finally { await fs.rm(tempGzip, { force: true }).catch(() => undefined); }
//     }
//     async verify(id: string) {
//         const backup = await prisma.backup.findUniqueOrThrow({ where: { id } });
//         if (!backup.checksum) throw new Error('El respaldo no tiene checksum registrado');
//         const valid = await verifyFileChecksum(backup.filePath, backup.checksum);
//         if (valid) await prisma.backup.update({ where: { id }, data: { status: 'VERIFIED', verifiedAt: new Date() } });
//         return { valid, checksum: backup.checksum };
//     }
//     async getFile(id: string) {
//         const backup = await prisma.backup.findUniqueOrThrow({ where: { id } });
//         await fs.access(backup.filePath);
//         return backup;
//     }
//     async restore(id: string, initiatedById?: string) {
//         const backup = await this.getFile(id);
//         if (!backup.checksum || !(await verifyFileChecksum(backup.filePath, backup.checksum))) throw new Error('Checksum inválido. Restauración cancelada.');
//         const log = await prisma.backupRestoreLog.create({ data: { backupId: id, status: 'RUNNING', initiatedById, initiatedBy: initiatedById } });
//         const tempGzip = path.join(os.tmpdir(), `${randomUUID()}.restore.gz`);
//         const started = Date.now();
//         try {
//             await decryptBackupToFile(backup.filePath, tempGzip);
//             const mysql = spawnMysqlImport();
//             const errors: Buffer[] = [];
//             mysql.stderr?.on('data', (chunk: Buffer) => errors.push(chunk));
//             await pipeline(createReadStream(tempGzip), createGunzip(), mysql.stdin!);
//             await new Promise<void>((resolve, reject) => mysql.once('close', code => code === 0 ? resolve() : reject(new Error(Buffer.concat(errors).toString() || `mysql import exit ${code}`))));
//             await prisma.backupRestoreLog.update({ where: { id: log.id }, data: { status: 'COMPLETED', completedAt: new Date(), duration: Date.now() - started } });
//             return { success: true, restoreLogId: log.id };
//         } catch (e) {
//             await prisma.backupRestoreLog.update({ where: { id: log.id }, data: { status: 'FAILED', completedAt: new Date(), duration: Date.now() - started, errorMessage: e instanceof Error ? e.message : 'Error de restauración' } });
//             throw e;
//         } finally { await fs.rm(tempGzip, { force: true }).catch(() => undefined); }
//     }
//     async remove(id: string) {
//         const backup = await prisma.backup.findUniqueOrThrow({ where: { id } });
//         await fs.rm(backup.filePath, { force: true });
//         await prisma.backup.delete({ where: { id } });
//         return { success: true };
//     }
// }
