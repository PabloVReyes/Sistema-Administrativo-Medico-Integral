import { Request, RequestHandler, Response } from "express";
import * as service from "./service";

const paramId = (request: Request): string => {
    const id = request.params.id;
    return typeof id === "string" ? id : Array.isArray(id) ? id[0] ?? "" : "";
};

export const getUsers: RequestHandler = async (request, response) => {
    const data = await service.getUsers(request.query as never);
    response.json(data);
};

export const getUser: RequestHandler = async (request, response) => {
    const data = await service.getUser(paramId(request));
    response.json(data);
};

export const createUser: RequestHandler = async (request, response) => {
    const data = await service.createUser(request.body as never);
    response.status(201).json(data);
};

export const updateUser: RequestHandler = async (request, response) => {
    const data = await service.updateUser(paramId(request), request.body as never);
    response.json(data);
};

export const deactivateUser: RequestHandler = async (request, response) => {
    const data = await service.deactivateUser(paramId(request));
    response.json(data);
};

export const deleteUser: RequestHandler = async (request, response) => {
    await service.removeUser(paramId(request));
    response.json({ success: true });
};

export const login: RequestHandler = async (request, response) => {
    const { username, password } = request.body;
    const data = await service.loginUser(username, password);
    response.json(data);
};

