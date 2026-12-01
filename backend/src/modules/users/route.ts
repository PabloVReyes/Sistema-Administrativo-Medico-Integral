import { Router } from "express";
import * as controller from "./controller";
import { authenticateToken, authorizePermission } from "../../middleware";
import { activityLog } from "../../middleware/activityLog";
import { PERMISSIONS } from "../../constants/permissions";

const router: Router = Router();

router.get(
    "/users",
    authenticateToken,
    authorizePermission([PERMISSIONS.USERS.READ]),
    activityLog("Consultar usuarios", "Usuarios"),
    controller.getUsers
);

router.get(
    "/users/:id",
    authenticateToken,
    authorizePermission([PERMISSIONS.USERS.READ]),
    activityLog("Ver detalle de usuario", "Usuarios"),
    controller.getUser
);

router.post(
    "/users",
    authenticateToken,
    authorizePermission([PERMISSIONS.USERS.CREATE]),
    activityLog("Crear usuario", "Usuarios"),
    controller.createUser
);

router.put(
    "/users/:id",
    authenticateToken,
    authorizePermission([PERMISSIONS.USERS.UPDATE]),
    activityLog("Actualizar usuario", "Usuarios"),
    controller.updateUser
);

router.patch(
    "/users/:id/desactivar",
    authenticateToken,
    authorizePermission([PERMISSIONS.USERS.DISABLE]),
    activityLog("Desactivar usuario", "Usuarios"),
    controller.deactivateUser
);

router.delete(
    "/users/:id",
    authenticateToken,
    authorizePermission([PERMISSIONS.USERS.DISABLE]),
    activityLog("Eliminar usuario", "Usuarios"),
    controller.deleteUser
);

export default router;
