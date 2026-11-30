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
// authenticateToken, authorizePermission(["patients.read"]),
// // Citas - require appropriate role
// app.get("/api/appointments", authenticateToken, authorize(["Administrador", "Médico", "Recepción"]), (_req: AuthRequest, res: Response) => {
//     res.json({
//         success: true,
//         data: {
//             message: "Lista de citas",
//         },
//     });
// });

// // Usuarios - solo Admin
// app.get("/api/users", authenticateToken, authorize(["Administrador"]), (_req: AuthRequest, res: Response) => {
//     res.json({
//         success: true,
//         data: {
//             message: "Lista de usuarios",
//         },
//     });
// });

// // Roles - require appropriate role
// app.get("/api/roles", authenticateToken, authorize(["Administrador", "Dirección"]), (_req: AuthRequest, res: Response) => {
//     res.json({
//         success: true,
//         data: {
//             message: "Roles y permisos",
//         },
//     });
// });


// Server
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});

app.use(HandlerError)
