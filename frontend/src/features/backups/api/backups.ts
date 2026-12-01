import { api } from "@/services";
import { BackupFilters } from "../types";

export const createBackupApi = () =>
    api.post("/backup");

export const getBackupApi = (params?: BackupFilters) =>
    api.get("/backups", { params });