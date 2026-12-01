import { Request, RequestHandler, Response } from "express"
import * as service from "./repository"

export const getRoles: RequestHandler = async (request: Request, response: Response) => {
    const data = await service.getRoles()
    response.json(data)
}
