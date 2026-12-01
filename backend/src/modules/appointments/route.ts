import { Router } from "express";
import * as controller from "./controller";
import { authenticateToken, authorizePermission } from "../../middleware";
import { activityLog } from "../../middleware/activityLog";
import { PERMISSIONS } from "../../constants/permissions";

const router: Router = Router();

router.get(
    "/appointments",
    authenticateToken,
    authorizePermission([PERMISSIONS.APPOINTMENTS.READ]),
    activityLog("Consultar citas", "Citas"),
    controller.getAppointments
);

router.get(
    "/appointments/:id",
    authenticateToken,
    authorizePermission([PERMISSIONS.APPOINTMENTS.READ]),
    activityLog("Ver detalle de cita", "Citas"),
    controller.getAppointment
);

router.post(
    "/appointments",
    authenticateToken,
    authorizePermission([PERMISSIONS.APPOINTMENTS.CREATE]),
    activityLog("Crear cita", "Citas"),
    controller.createAppointment
);

router.put(
    "/appointments/:id",
    authenticateToken,
    authorizePermission([PERMISSIONS.APPOINTMENTS.UPDATE]),
    activityLog("Actualizar cita", "Citas"),
    controller.updateAppointment
);

router.patch(
    "/appointments/:id/cancelar",
    authenticateToken,
    authorizePermission([PERMISSIONS.APPOINTMENTS.UPDATE]),
    activityLog("Cancelar cita", "Citas"),
    controller.cancelAppointment
);

router.delete(
    "/appointments/:id",
    authenticateToken,
    authorizePermission([PERMISSIONS.APPOINTMENTS.DELETE]),
    activityLog("Eliminar cita", "Citas"),
    controller.deleteAppointment
);

export default router;
