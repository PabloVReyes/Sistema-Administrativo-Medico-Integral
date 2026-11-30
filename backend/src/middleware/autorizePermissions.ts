import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";

export const authorizePermission = (requiredPermissions: string[]) => {
    return (
        request: AuthRequest,
        response: Response,
        next: NextFunction
    ) => {
        if (!request.user) {
            return response.status(401).json({
                success: false,
                message: "Usuario no autenticado.",
            });
        }

        const userPermissions = request.user.permissions ?? [];

        const hasPermission = requiredPermissions.every((permission) =>
            userPermissions.includes(permission)
        );

        if (!hasPermission) {
            return response.status(403).json({
                success: false,
                message: "No tiene permisos para realizar esta acción.",
            });
        }

        next();
    };
};