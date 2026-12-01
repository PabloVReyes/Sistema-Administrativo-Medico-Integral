import { Request, RequestHandler, Response } from "express";
import * as service from "./service";

export const search: RequestHandler = async (request, response) => {
    const q = (request.query.q as string) ?? "";
    const limit = request.query.limit
        ? Number(request.query.limit)
        : 10;

    const data = await service.search(q, limit);
    response.json(data);
};
