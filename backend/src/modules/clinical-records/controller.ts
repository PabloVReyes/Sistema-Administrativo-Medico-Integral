import { Request, RequestHandler, Response } from "express";
import * as service from "./service";

const paramId = (request: Request): string => {
    const id = request.params.id;
    return typeof id === "string" ? id : Array.isArray(id) ? id[0] ?? "" : "";
};

export const getClinicalRecords: RequestHandler = async (request, response) => {
    const data = await service.getClinicalRecords(request.query as never);
    response.json(data);
};

export const getClinicalRecord: RequestHandler = async (request, response) => {
    const data = await service.getClinicalRecord(paramId(request));
    response.json(data);
};

export const getClinicalRecordsByPatient: RequestHandler = async (
    request,
    response
) => {
    const data = await service.getClinicalRecordsByPatient(paramId(request));
    response.json(data);
};

export const createClinicalRecord: RequestHandler = async (request, response) => {
    const data = await service.createClinicalRecord(request.body as never);
    response.status(201).json(data);
};

export const updateClinicalRecord: RequestHandler = async (request, response) => {
    const data = await service.updateClinicalRecord(
        paramId(request),
        request.body as never
    );
    response.json(data);
};
