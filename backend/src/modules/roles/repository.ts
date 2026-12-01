import { database } from "../../config"

export const getRoles = async () => {
    try {
        return await database.role.findMany({})
    } catch (error) {
        throw new Error("Error al obtener los roles")
    }
}