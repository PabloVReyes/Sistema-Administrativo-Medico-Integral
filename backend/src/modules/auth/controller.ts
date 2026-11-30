import { Request, RequestHandler, Response } from "express";
import * as service from "./service"

export const login: RequestHandler = async (request: Request, response: Response) => {
    const { username, password } = request.body
    const data = await service.login({ username, password })
    response.json(data)
}