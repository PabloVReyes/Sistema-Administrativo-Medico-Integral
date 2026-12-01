import { Request, Response, NextFunction, RequestHandler } from 'express';
import * as servide from "./service"
import { serializeBigInt } from '../../utils';

export const getBackups = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = await servide.getBackups(req.query)
        res.json(serializeBigInt(data));
    } catch (e) {
        next(e);
    }
};

export const createBackup: RequestHandler = async (request: Request, response: Response, next: NextFunction) => {
    try {
        await servide.createBackup()
        response.json("Ok")
    } catch (e) {
        next(e);
    }
}