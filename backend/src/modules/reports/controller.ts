import { Request, RequestHandler, Response } from "express";
import * as service from "./service";

export const getAppointmentsReport: RequestHandler = async (
    request,
    response
) => {
    const data = await service.getAppointmentsReport(request.query as never);
    response.json(data);
};

export const getPatientsReport: RequestHandler = async (
    request,
    response
) => {
    const data = await service.getPatientsReport(request.query as never);
    response.json(data);
};

export const getActivityReport: RequestHandler = async (
    request,
    response
) => {
    const data = await service.getActivityReport(request.query as never);
    response.json(data);
};

export const exportReport: RequestHandler = async (request, response) => {
    const { type } = request.params as { type: string };
    const data = await service.exportReport(type, request.query as never);
    response.json(data);
};
