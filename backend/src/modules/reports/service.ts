import * as repository from "./repository";

interface RangeDto {
    start?: string;
    end?: string;
}

const parseRange = (dto: RangeDto) => {
    const start = dto.start ? new Date(dto.start) : undefined;
    const end = dto.end ? new Date(dto.end) : undefined;
    return { start, end };
};

export const getAppointmentsReport = (dto: RangeDto) =>
    repository.getAppointmentsSummary(parseRange(dto));

export const getPatientsReport = (dto: RangeDto) =>
    repository.getPatientsSummary(parseRange(dto));

export const getActivityReport = (dto: RangeDto) =>
    repository.getActivitySummary(parseRange(dto));

export const exportReport = async (type: string, dto: RangeDto) => {
    const data = await (() => {
        switch (type) {
            case "appointments":
                return repository.getAppointmentsSummary(parseRange(dto));
            case "patients":
                return repository.getPatientsSummary(parseRange(dto));
            case "activity":
                return repository.getActivitySummary(parseRange(dto));
            default:
                throw new Error("Tipo de reporte no soportado");
        }
    })();

    return {
        type,
        generatedAt: new Date(),
        range: { start: dto.start, end: dto.end },
        data,
    };
};
