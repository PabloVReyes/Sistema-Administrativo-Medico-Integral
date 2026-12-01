import { Router } from "express";
import * as controller from "./controller";
import { authenticateToken, authorizePermission } from "../../middleware";
import { activityLog } from "../../middleware/activityLog";
import { PERMISSIONS } from "../../constants/permissions";

const router: Router = Router();

router.get(
    "/reports/appointments",
    authenticateToken,
    authorizePermission([PERMISSIONS.REPORTS.READ]),
    activityLog("Consultar reporte de citas", "Reportes"),
    controller.getAppointmentsReport
);

router.get(
    "/reports/patients",
    authenticateToken,
    authorizePermission([PERMISSIONS.REPORTS.READ]),
    activityLog("Consultar reporte de pacientes", "Reportes"),
    controller.getPatientsReport
);

router.get(
    "/reports/activity",
    authenticateToken,
    authorizePermission([PERMISSIONS.REPORTS.READ]),
    activityLog("Consultar reporte de actividad", "Reportes"),
    controller.getActivityReport
);

router.get(
    "/reports/export/:type",
    authenticateToken,
    authorizePermission([PERMISSIONS.REPORTS.EXPORT]),
    activityLog("Exportar reporte", "Reportes"),
    controller.exportReport
);

export default router;
