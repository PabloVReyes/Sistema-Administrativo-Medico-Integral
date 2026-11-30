import { HttpError } from "../../error";
import { comparePassword, generateToken } from "../../utils";
import * as repository from "./repository"

interface Props {
    username: string;
    password: string;
}

const DUMMY_HASH = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8Q8ZC6zQ6YqZ0zcKXqQyV2pA6Y5G2K";

export const login = async ({ username, password }: Props) => {
    const user = await repository.getUser({ username })
    const hash = user?.passwordHash ?? DUMMY_HASH
    const valid = await comparePassword({ password, hash })

    if (!user || !valid)
        throw new HttpError(401, "Credenciales inválidas")

    if (!user.isActive)
        throw new HttpError(403, "Usuario desactivado")

    const permissions = user.roles.flatMap(r =>
        r.permissions.map(p => p.name)
    )

    const roles = user.roles.map(r => r.name)

    const token = generateToken({
        id: user.id,
        username,
        roles,
        permissions
    })

    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            roles,
            permissions
        }
    }
}