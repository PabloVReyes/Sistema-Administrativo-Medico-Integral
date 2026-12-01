import { Router } from "express";
import * as controller from "./controller";
import { authenticateToken, authorizePermission } from "../../middleware";
import { activityLog } from "../../middleware/activityLog";
import { PERMISSIONS } from "../../constants/permissions";

const router: Router = Router();

router.get(
    "/clinical-records",
    authenticateToken,
    authorizePermission([PERMISSIONS.RECORDS.READ]),
    activityLog("Consultar expedientes clínicos", "Expedientes"),
    controller.getClinicalRecords
);

router.get(
    "/clinical-records/patient/:patientId",
    authenticateToken,
    authorizePermission([PERMISSIONS.RECORDS.READ]),
    activityLog("Ver expedientes de paciente", "Expedientes"),
    controller.getClinicalRecordsByPatient
);

router.get(
    "/clinical-records/:id",
    authenticateToken,
    authorizePermission([PERMISSIONS.RECORDS.READ]),
    activityLog("Ver detalle de expediente clínico", "Expedientes"),
    controller.getClinicalRecord
);

router.post(
    "/clinical-records",
    authenticateToken,
    authorizePermission([PERMISSIONS.RECORDS.CREATE]),
    activityLog("Crear consulta / expediente clínico", "Expedientes"),
    controller.createClinicalRecord
);

router.put(
    "/clinical-records/:id",
    authenticateToken,
    authorizePermission([PERMISSIONS.RECORDS.UPDATE]),
    activityLog("Actualizar expediente clínico", "Expedientes"),
    controller.updateClinicalRecord
);

export default router;
