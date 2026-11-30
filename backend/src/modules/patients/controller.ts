import { Request, RequestHandler, Response } from "express";
import * as service from './service'

export const getPatients: RequestHandler = async (request: Request, response: Response) => {
    const data = await service.getPatients(request.query)
    response.json(data)
}

export const postPatient: RequestHandler = async (request: Request, response: Response) => {
    const data = await service.postPatient(request.body)
    response.json(data)
}