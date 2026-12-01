import * as repository from "./repository"

export const getRoles = async () => {
    const data = await repository.getRoles()
    return data
}
