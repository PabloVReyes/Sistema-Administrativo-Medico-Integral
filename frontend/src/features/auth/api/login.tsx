import { api } from "@/services";

export const loginApi = (username: string, password: string) =>
    api.post("/login", { username, password });