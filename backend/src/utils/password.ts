import * as bcrypt from "bcrypt";

interface Props {
    password: string;
    hash: string;
}

export const comparePassword = async ({ password, hash }: Props): Promise<boolean> => {
    return bcrypt.compare(password, hash)
}