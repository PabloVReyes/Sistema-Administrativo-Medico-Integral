export type BackupStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'VERIFYING' | 'VERIFIED' | 'RESTORING';
export type BackupType = 'DATABASE';
export interface BackupDto {
  id: string; name: string; type: BackupType; status: BackupStatus;
  fileName: string; fileSize: string | null; checksum: string | null;
  startedAt: Date | null; completedAt: Date | null; duration: number | null;
  verifiedAt: Date | null; errorMessage?: string | null; source: string; createdAt: Date;
}
