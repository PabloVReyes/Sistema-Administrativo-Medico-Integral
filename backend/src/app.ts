import express, { Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { HandlerError } from "./error";
import { authenticateToken } from "./middleware"
import { AuthRequest } from "./types";

// Rutas
import authRoute from "./modules/auth/route"
import patientRoute from "./modules/patients/route"
import appointmentRoute from "./modules/appointments/route"
import clinicalRecordRoute from "./modules/clinical-records/route"
import userRoute from "./modules/users/route"
import reportRoute from "./modules/reports/route"
import searchRoute from "./modules/search/route"
import auditLogRoute from "./modules/audit-log/route"
import backupRoute from "./modules/backups/routes"
import rolesRoute from "./modules/roles/route"


dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// JSON
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// CORS
const allowedOrigins = process.env.ALLOWED_ORIGINS
    ?.split(',')
    .map(origin => origin.trim())
    .filter(Boolean) ?? ['http://localhost:5173'];

if (process.env.NODE_ENV === 'test') {
    app.use(cors());
} else {
    app.use(cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true,
    }));
}

// ============================================================
// Estado de la aplicación
// ============================================================

app.get("/", (_, res) => {
    res.json({
        status: "ok",
        timestamp: new Date().toISOString(),
    });
})

// ============================================================
// RUTAS DE AUTENTICACIÓN
// ============================================================

// Login - autenticar usuario y generar token
app.use("/api", authRoute)

// Verificar token (endpoint público para testing)
app.get("/api/auth/me", authenticateToken, (req: AuthRequest, res: Response) => {
    res.json({
        success: true,
        data: {
            user: req.user,
        },
    });
});

// ============================================================
// RUTAS DE PRUEBA CON RBAC
// ============================================================

// Dashboard - accessible to authenticated users
app.get("/api/dashboard", authenticateToken, (req: AuthRequest, res: Response) => {
    res.json({
        success: true,
        data: {
            message: "Dashboard accessible",
            userRole: req.user?.role,
        },
    });
});

// Pacientes - require Admin or specific role
app.use("/api", patientRoute);

// Citas médicas
app.use("/api", appointmentRoute);

// Expedientes clínicos
app.use("/api", clinicalRecordRoute);

// Administración de usuarios
app.use("/api", userRoute);

// Reportes
app.use("/api", reportRoute);

// Búsquedas rápidas
app.use("/api", searchRoute);

// Registro de actividades (auditoría)
app.use("/api", auditLogRoute);

// Respaldos
app.use("/api", backupRoute);

// Roles
app.use("/api", rolesRoute);



// Server
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});

app.use(HandlerError)
