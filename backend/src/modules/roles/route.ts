import { Router } from "express";
import * as controller from "./controller";
import { authenticateToken, authorizePermission } from "../../middleware";
import { activityLog } from "../../middleware/activityLog";
import { PERMISSIONS } from "../../constants/permissions";

const router: Router = Router();

router.get(
    "/roles",
    authenticateToken,
    authorizePermission([PERMISSIONS.ROLES.READ]),
    activityLog("Ver detalle de usuario", "Usuarios"),
    controller.getRoles
);

export default router;
