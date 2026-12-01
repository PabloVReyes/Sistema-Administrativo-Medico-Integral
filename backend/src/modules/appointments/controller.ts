import { Request, RequestHandler, Response } from "express";
import * as service from "./service";

export const getAppointments: RequestHandler = async (request, response) => {
    const data = await service.getAppointments(request.query as never);
    response.json(data);
};

const paramId = (request: Request): string => {
    const id = request.params.id;
    return typeof id === "string" ? id : Array.isArray(id) ? id[0] ?? "" : "";
};

export const getAppointment: RequestHandler = async (request, response) => {
    const data = await service.getAppointment(paramId(request));
    response.json(data);
};

export const createAppointment: RequestHandler = async (request, response) => {
    const data = await service.createAppointment(request.body as never);
    response.status(201).json(data);
};

export const updateAppointment: RequestHandler = async (request, response) => {
    const data = await service.updateAppointment(paramId(request), request.body as never);
    response.json(data);
};

export const cancelAppointment: RequestHandler = async (request, response) => {
    const data = await service.cancelAppointment(paramId(request));
    response.json(data);
};

export const deleteAppointment: RequestHandler = async (request, response) => {
    await service.removeAppointment(paramId(request));
    response.json({ success: true });
};
