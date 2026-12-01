import { Request, Response, NextFunction } from "express";
import { database } from "../config";
import { AuthRequest } from "../types";

/**
 * Middleware de auditoría: registra en la tabla AuditLog la acción ejecutada
 * sobre un módulo del sistema. No bloquea la respuesta HTTP; si el registro de
 * auditoría falla, la petición continúa normalmente.
 *
 * @param action Nombre legible de la acción (ej. "Crear cita").
 * @param modulo Nombre del módulo (ej. "Citas").
 */
export const activityLog = (action: string, modulo: string) => {
    return async (
        request: AuthRequest,
        response: Response,
        next: NextFunction
    ) => {
        const ip =
            request.ip ??
            request.socket?.remoteAddress ??
            request.headers["x-forwarded-for"] ??
            null;
        const userAgent = request.get("user-agent") ?? null;

        const originalJson = response.json.bind(response);

        response.json = function (body: unknown) {
            const resultado =
                response.statusCode < 400 ? "Exitoso" : "Fallido";
            const user = request.user;

            (async () => {
                try {
                    await database.auditLog.create({
                        data: {
                            usuarioId: user?.id ?? null,
                            usuario: user?.username ?? "sistema",
                            accion: action,
                            modulo,
                            recurso:
                                String(
                                    request.params.id ??
                                    request.body?.id ??
                                    ""
                                ) || undefined,
                            resultado,
                            ip: typeof ip === "string" ? ip : null,
                            userAgent,
                        },
                    });
                } catch {
                    // Nunca interrumpir el flujo por un fallo de auditoría
                }
            })();

            return originalJson(body);
        };

        next();
    };
};
