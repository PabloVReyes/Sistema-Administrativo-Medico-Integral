import { spawn } from 'node:child_process';
import { createGzip } from 'node:zlib';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

function mysqlEnv() {
    const env = { ...process.env };
    if (!env.DB_HOST || !env.DB_NAME || !env.DB_USER || !env.DB_PASSWORD) {
        throw new Error('Faltan DB_HOST, DB_NAME, DB_USER o DB_PASSWORD');
    }
    return env;
}
export async function dumpDatabaseToGzip(outputPath: string): Promise<void> {
    const env = mysqlEnv();
    const dump = spawn('mysqldump', [
        '--host', env.DB_HOST!, '--port', env.MYSQL_PORT || '3306',
        '--user', env.DB_USER!, '--single-transaction', '--routines', '--triggers', '--events',
        '--hex-blob', '--default-character-set=utf8mb4', env.DB_NAME!,
    ], { env: { ...env, MYSQL_PWD: env.DB_PASSWORD } });
    const gzip = createGzip({ level: 6 });
    const out = createWriteStream(outputPath);
    // Drain stderr so a verbose mysqldump process cannot block on its pipe.
    dump.stderr?.on('data', () => undefined);
    const errorPromise = new Promise<void>((resolve, reject) => {
        dump.once('error', reject);
        dump.once('close', (code) => code === 0 ? resolve() : reject(new Error(`mysqldump terminó con código ${code}`)));
    });
    await Promise.all([pipeline(dump.stdout, gzip, out), errorPromise]);
    if (dump.stderr) {
        // stderr is intentionally not interpreted as fatal; mysqldump may emit warnings.
    }
}
export function spawnMysqlImport(): ReturnType<typeof spawn> {
    const env = mysqlEnv();
    return spawn('mysql', [
        '--host', env.DB_HOST!, '--port', env.MYSQL_PORT || '3306',
        '--user', env.DB_USER!, env.DB_NAME!,
    ], { env: { ...env, MYSQL_PWD: env.DB_PASSWORD }, stdio: ['pipe', 'ignore', 'pipe'] });
}
