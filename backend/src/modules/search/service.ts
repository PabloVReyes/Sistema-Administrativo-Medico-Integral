import * as repository from "./repository";

export const search = async (q: string, limit: number) => {
    const [patients, appointments, users] = await Promise.all([
        repository.searchPatients(q, limit),
        repository.searchAppointments(q, limit),
        repository.searchUsers(q, limit),
    ]);

    return {
        query: q,
        results: {
            pacientes: patients,
            citas: appointments,
            usuarios: users,
        },
        total: patients.length + appointments.length + users.length,
    };
};
