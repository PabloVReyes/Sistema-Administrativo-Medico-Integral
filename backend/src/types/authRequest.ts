import { Request } from "express";
import { JwtPayload } from "jsonwebtoken";

export interface AuthUser extends JwtPayload {
    id: string;
    username: string;
    roles: string[];
    permissions: string[];
}

export interface AuthRequest extends Request {
    user?: AuthUser;
}