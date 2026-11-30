import { Router } from "express";
import * as controller from "./controller"
import { authenticateToken, authorizePermission } from "../../middleware";

const router: Router = Router()

router.get("/patients", authenticateToken, authorizePermission(["patients.read"]), controller.getPatients)
router.post("/patient", authenticateToken, authorizePermission(["patients.create"]), controller.postPatient)

export default router;