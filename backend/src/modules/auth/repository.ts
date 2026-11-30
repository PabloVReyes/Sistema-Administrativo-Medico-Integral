import { database } from "../../config"

interface Props {
    username: string;
}

export const getUser = async ({ username }: Props) => {
    try {
        return await database.user.findUnique({
            where: {
                username
            },
            include: {
                roles: {
                    include: {
                        permissions: {}
                    }
                }
            }
        })
    } catch (error) {
        throw new Error("Usuario no encontrado")
    }
}