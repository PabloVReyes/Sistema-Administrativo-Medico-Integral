import { Router } from "express";
import * as controller from "./controller";
import { authenticateToken, authorizePermission } from "../../middleware";
import { activityLog } from "../../middleware/activityLog";
import { PERMISSIONS } from "../../constants/permissions";

const router: Router = Router();

router.get(
    "/search",
    authenticateToken,
    authorizePermission([PERMISSIONS.SEARCH.READ]),
    activityLog("Búsqueda rápida", "Búsquedas"),
    controller.search
);

export default router;
