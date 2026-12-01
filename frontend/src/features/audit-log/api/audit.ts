import { api } from "@/services";
import { AuditFilters } from "../types/audit";

export const getAuditLogApi = (params?: AuditFilters) => {
    return api.get("/audit-logs", { params })
}