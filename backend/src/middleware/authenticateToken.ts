import { Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { AuthRequest, AuthUser } from "../types";

const isAuthUser = (payload: JwtPayload): payload is AuthUser => {
    return (
        typeof payload.id === "string" &&
        typeof payload.username === "string" &&
        Array.isArray(payload.roles) &&
        Array.isArray(payload.permissions)
    );
};

export const authenticateToken = (
    request: AuthRequest,
    response: Response,
    next: NextFunction
) => {
    const JWT_SECRET = process.env.JWT_SECRET;

    if (!JWT_SECRET) {
        console.error("JWT_SECRET no está configurado");

        return response.status(500).json({
            success: false,
            message: "Error de configuración del servidor.",
        });
    }

    const authHeader = request.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

    if (!token) {
        return response.status(401).json({
            success: false,
            message: "Acceso denegado. Token no proporcionado.",
        });
    }

    jwt.verify(token, JWT_SECRET, (error, decoded) => {
        if (error) {
            if (error.name === "TokenExpiredError") {
                return response.status(401).json({
                    success: false,
                    message: "Sesión expirada. Inicie sesión nuevamente.",
                });
            }

            return response.status(401).json({
                success: false,
                message: "Token inválido o no autorizado.",
            });
        }

        if (
            !decoded ||
            typeof decoded === "string" ||
            !isAuthUser(decoded)
        ) {
            return response.status(401).json({
                success: false,
                message: "Payload del token inválido.",
            });
        }

        request.user = decoded;
        next();
    });
};