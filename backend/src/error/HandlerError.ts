import { Request, Response, NextFunction } from "express";
import { HttpError } from "./HttpError";

export const HandlerError = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (err instanceof HttpError) {
        return res.status(err.status).json({
            success: false,
            message: err.message,
        });
    }

    console.error(err);

    return res.status(500).json({
        success: false,
        message: "Error interno del servidor",
    });
};