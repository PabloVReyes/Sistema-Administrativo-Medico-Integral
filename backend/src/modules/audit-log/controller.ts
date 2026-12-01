import { Request, RequestHandler, Response } from "express";
import * as service from "./service";

export const getAuditLogs: RequestHandler = async (request, response) => {
    const data = await service.getAuditLogs(request.query as never);
    response.json(data);
};

export const getAuditLogSummary: RequestHandler = async (
    request,
    response
) => {
    const data = await service.getAuditLogSummary();
    response.json(data);
};
