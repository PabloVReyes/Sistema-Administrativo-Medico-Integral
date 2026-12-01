import { Router } from "express";
import * as controller from "./controller";
import { authenticateToken, authorizePermission } from "../../middleware";
import { activityLog } from "../../middleware/activityLog";
import { PERMISSIONS } from "../../constants/permissions";

const router: Router = Router();

router.get(
    "/audit-logs",
    authenticateToken,
    authorizePermission([PERMISSIONS.AUDIT.READ]),
    activityLog("Consultar registros de auditoría", "Auditoría"),
    controller.getAuditLogs
);

router.get(
    "/audit-logs/summary",
    authenticateToken,
    authorizePermission([PERMISSIONS.AUDIT.READ]),
    activityLog("Consultar resumen de auditoría", "Auditoría"),
    controller.getAuditLogSummary
);

export default router;
