import crypto from 'node:crypto';
import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { Transform } from 'node:stream';

const MAGIC = Buffer.from('SAMI1');
const HEADER_SIZE = MAGIC.length + 12;
const TAG_SIZE = 16;

export function getEncryptionKey(): Buffer {
  const raw = process.env.BACKUP_ENCRYPTION_KEY;
  if (!raw) throw new Error('BACKUP_ENCRYPTION_KEY no está configurada');
  const key = Buffer.from(raw, 'hex');
  if (key.length !== 32) throw new Error('BACKUP_ENCRYPTION_KEY debe ser hexadecimal de 64 caracteres (32 bytes)');
  return key;
}

export async function encryptCompressedFile(input: string, output: string): Promise<void> {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const header = Buffer.concat([MAGIC, iv]);
  await fs.promises.writeFile(output, header);
  await pipeline(createReadStream(input), cipher, createWriteStream(output, { flags: 'a' }));
  await fs.promises.appendFile(output, cipher.getAuthTag());
}

export async function decryptBackupToFile(input: string, output: string): Promise<void> {
  const stat = await fs.promises.stat(input);
  if (stat.size < HEADER_SIZE + TAG_SIZE) throw new Error('Archivo de respaldo inválido o incompleto');
  const fd = await fs.promises.open(input, 'r');
  try {
    const header = Buffer.alloc(HEADER_SIZE);
    await fd.read(header, 0, HEADER_SIZE, 0);
    if (!header.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('Formato de respaldo SAMI no reconocido');
    const iv = header.subarray(MAGIC.length);
    const tag = Buffer.alloc(TAG_SIZE);
    await fd.read(tag, 0, TAG_SIZE, stat.size - TAG_SIZE);
    const decipher = crypto.createDecipheriv('aes-256-gcm', getEncryptionKey(), iv);
    decipher.setAuthTag(tag);
    const ciphertext = createReadStream(input, { start: HEADER_SIZE, end: stat.size - TAG_SIZE - 1 });
    await pipeline(ciphertext, decipher, createWriteStream(output));
  } finally { await fd.close(); }
}
export async function sha256File(path: string): Promise<string> {
  const hash = crypto.createHash('sha256');
  await pipeline(createReadStream(path), new Transform({ transform(chunk, _encoding, cb) { hash.update(chunk); cb(null, chunk); } }));
  return hash.digest('hex');
}
export async function verifyFileChecksum(path: string, expected: string): Promise<boolean> {
  return (await sha256File(path)) === expected;
}
