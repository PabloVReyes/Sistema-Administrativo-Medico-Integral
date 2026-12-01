import { useState, useEffect } from "react";
import { Group, Pagination, Select, Text } from "@mantine/core";
import { IcSearch, IcPlus, IcEdit, IcTrash, IcCalendar, IcEye } from "../../../components/Icons";
import { useAppointmentsStore } from "../store/appointments";
import { Appointment, EstadoCita } from "../types/appointments";
import { formatDate } from "@/utils";

export interface EstadoCitaBadgeProps {
    estado: EstadoCita;
}

function EstadoCitaBadge({ estado }: EstadoCitaBadgeProps) {
    const map: Record<string, string> = {
        Pendiente: "badge-warning",
        Confirmada: "badge-success",
        Atendida: "badge-info",
        Cancelada: "badge-danger",
    };
    return <span className={`badge ${map[estado] || "badge-muted"}`}>{estado}</span>;
}

export const Appointments = () => {
    const fetchAppointments = useAppointmentsStore((state) => state.fetchAppointments);
    const appointments = useAppointmentsStore((state) => state.appointments);
    const total = useAppointmentsStore((state) => state.total);
    const totalPages = useAppointmentsStore((state) => state.totalPages);
    const page = useAppointmentsStore((state) => state.page);
    const limit = useAppointmentsStore((state) => state.limit);
    const setPage = useAppointmentsStore((state) => state.setPage);
    const setLimit = useAppointmentsStore((state) => state.setLimit);
    const setFilters = useAppointmentsStore((state) => state.setFilters);
    const filters = useAppointmentsStore((state) => state.filters);
    const patients = useAppointmentsStore((state) => state.patients);
    const fetchPatients = useAppointmentsStore((state) => state.fetchPatients);
    const createAppointment = useAppointmentsStore((state) => state.createAppointment);
    const cancelAppointment = useAppointmentsStore((state) => state.cancelAppointment);
    const deleteAppointment = useAppointmentsStore((state) => state.deleteAppointment);

    const isLoading = useAppointmentsStore((state) => state.isLoading);
    const isSubmitting = useAppointmentsStore((state) => state.isSubmitting);
    const error = useAppointmentsStore((state) => state.error);

    const [openCreate, setOpenCreate] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const [formPaciente, setFormPaciente] = useState("");
    const [formMedico, setFormMedico] = useState("");
    const [formArea, setFormArea] = useState("");
    const [formFecha, setFormFecha] = useState("");
    const [formHora, setFormHora] = useState("");
    const [formEstado, setFormEstado] = useState(EstadoCita.Pendiente);
    const [formMotivo, setFormMotivo] = useState("");

    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        fetchAppointments();
        fetchPatients();
    }, [fetchAppointments, fetchPatients]);

    const medicos = Array.from(
        new Set(appointments.map((a) => a.medico))
    ).sort();

    const areas = Array.from(
        new Set(appointments.map((a) => a.area))
    ).sort();

    const validateCreate = (): boolean => {
        const next: Record<string, string> = {};
        let valid = true;

        if (!formPaciente) {
            next.paciente = "Seleccione un paciente";
            valid = false;
        }
        if (!formMedico.trim()) {
            next.medico = "El médico es obligatorio";
            valid = false;
        }
        if (!formArea.trim()) {
            next.area = "Seleccione un área";
            valid = false;
        }
        if (!formFecha) {
            next.fecha = "Seleccione una fecha";
            valid = false;
        }
        if (!formHora) {
            next.hora = "Seleccione una hora";
            valid = false;
        }

        setFormErrors(next);
        return valid;
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateCreate()) return;
        if (!formPaciente || !formFecha || !formHora) return;

        const patient = patients.find((p) => p.nombre === formPaciente);
        if (!patient) {
            setFormErrors({ paciente: "Seleccione un paciente válido" });
            return;
        }

        const created = await createAppointment({
            patientId: patient.id,
            medico: formMedico.trim(),
            area: formArea.trim() || "Medicina General",
            fecha: formFecha,
            hora: formHora,
            estado: formEstado,
            motivo: formMotivo.trim() || undefined,
        });

        if (created) {
            setOpenCreate(false);
            setFormPaciente("");
            setFormMedico("");
            setFormArea("");
            setFormFecha("");
            setFormHora("");
            setFormEstado(EstadoCita.Pendiente);
            setFormMotivo("");
            setFormErrors({});
        }
    };

    const estadoOptions = Object.values(EstadoCita);

    return (
        <div>
            <div className="section-header">
                <div>
                    <h1 className="page-title">Citas médicas</h1>
                    <p className="page-subtitle">{total} citas programadas en el sistema</p>
                </div>
                <button className="btn btn-primary" onClick={() => setOpenCreate(true)}>
                    <IcPlus /> Nueva cita
                </button>
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            <div className="card">
                {/* Toolbar */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
                    <div className="search-bar">
                        <IcSearch />
                        <input
                            className="search-input"
                            placeholder="Buscar por paciente, médico, área o estado..."
                            value={filters.search ?? ""}
                            onChange={(e) => setFilters({ search: e.currentTarget.value })}
                        />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <select
                            className="form-select"
                            style={{ width: 150 }}
                            value={filters.estado ?? ""}
                            onChange={(e) => setFilters({ estado: e.currentTarget.value as EstadoCita })}
                        >
                            <option value="">Estado</option>
                            {estadoOptions.map((e) => (
                                <option key={e} value={e}>{e}</option>
                            ))}
                        </select>
                        <select
                            className="form-select"
                            style={{ width: 150 }}
                            value={filters.medico ?? ""}
                            onChange={(e) => setFilters({ medico: e.currentTarget.value })}
                        >
                            <option value="">Médico</option>
                            {medicos.map((m) => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--text-muted)" }}>
                        {appointments.length} resultado{appointments.length !== 1 ? "s" : ""}
                    </div>
                </div>

                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Paciente</th>
                                <th>Médico</th>
                                <th>Fecha</th>
                                <th>Hora</th>
                                <th>Área</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {appointments.map((a) => (
                                <tr key={a.id}>
                                    <td><span className="mono" style={{ color: "var(--primary)", fontWeight: 600 }}>{a.id}</span></td>
                                    <td style={{ fontWeight: 500 }}>{a.paciente}</td>
                                    <td style={{ color: "var(--text-secondary)" }}>{a.medico}</td>
                                    <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>{formatDate(a.fecha)}</td>
                                    <td style={{ fontWeight: 500 }}>{a.hora}</td>
                                    <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>{a.area}</td>
                                    <td><EstadoCitaBadge estado={a.estado} /></td>
                                    <td>
                                        <div style={{ display: "flex", gap: 4 }}>
                                            <button className="btn-icon" title="Ver"><IcEye /></button>
                                            <button className="btn-icon" title="Editar"><IcEdit /></button>
                                            <button
                                                className="btn-icon"
                                                title="Cancelar"
                                                style={{ color: "var(--danger)" }}
                                                onClick={() => cancelAppointment(a.id)}
                                            >
                                                <IcTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {appointments.length === 0 && (
                                <tr>
                                    <td colSpan={8} style={{ textAlign: "center", color: "var(--text-muted)", padding: 32 }}>
                                        No se encontraron citas con esos criterios.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <Group justify="space-between" mt="md">
                    <Group gap={5}>
                        <Text size="xs" c="dimmed">
                            Mostrar
                        </Text>
                        <Select
                            w={80}
                            size="xs"
                            data={["5", "10", "25", "50", "100"]}
                            value={String(limit)}
                            onChange={(value) => {
                                if (value) setLimit(Number(value));
                            }}
                            allowDeselect={false}
                            disabled={isLoading}
                        />
                        <Text size="xs" c="dimmed">
                            elementos por página
                        </Text>
                    </Group>
                    <Text size="xs" c="dimmed">
                        Mostrando {appointments.length} de {total} citas
                    </Text>
                    <Pagination
                        total={totalPages}
                        value={page}
                        onChange={setPage}
                        disabled={isLoading || totalPages === 0}
                        size="sm"
                        withEdges
                        siblings={1}
                        boundaries={1}
                    />
                </Group>
            </div>

            {/* Modal: nueva cita */}
            {openCreate && (
                <div className="modal-overlay" onClick={() => setOpenCreate(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Programar cita médica</div>
                        <form onSubmit={handleSave}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Paciente</label>
                                    <select
                                        className={`form-input${formErrors.paciente ? " field-error-input" : ""}`}
                                        value={formPaciente}
                                        onChange={(e) => {
                                            setFormPaciente(e.currentTarget.value);
                                            if (formErrors.paciente) setFormErrors({});
                                        }}
                                    >
                                        <option value="">Seleccionar paciente</option>
                                        {patients.map((p) => (
                                            <option key={p.id} value={p.nombre}>{p.nombre}</option>
                                        ))}
                                    </select>
                                    {formErrors.paciente && <span className="field-error">{formErrors.paciente}</span>}
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Médico</label>
                                    <input
                                        className={`form-input${formErrors.medico ? " field-error-input" : ""}`}
                                        placeholder="Ej. Dr. Hernández"
                                        value={formMedico}
                                        onChange={(e) => {
                                            setFormMedico(e.currentTarget.value);
                                            if (formErrors.medico) setFormErrors({});
                                        }}
                                    />
                                    {formErrors.medico && <span className="field-error">{formErrors.medico}</span>}
                                </div>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Área</label>
                                    <select
                                        className={`form-input${formErrors.area ? " field-error-input" : ""}`}
                                        value={formArea}
                                        onChange={(e) => {
                                            setFormArea(e.currentTarget.value);
                                            if (formErrors.area) setFormErrors({});
                                        }}
                                    >
                                        <option value="Medicina General">Medicina General</option>
                                        <option value="Pediatría">Pediatría</option>
                                        <option value="Ginecología">Ginecología</option>
                                        <option value="Cardiología">Cardiología</option>
                                        <option value="Dermatología">Dermatología</option>
                                    </select>
                                    {formErrors.area && <span className="field-error">{formErrors.area}</span>}
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Estado</label>
                                    <select
                                        className="form-input"
                                        value={formEstado}
                                        onChange={(e) => setFormEstado(e.currentTarget.value as EstadoCita)}
                                    >
                                        {estadoOptions.map((e) => (
                                            <option key={e} value={e}>{e}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Fecha</label>
                                    <input
                                        className={`form-input${formErrors.fecha ? " field-error-input" : ""}`}
                                        type="date"
                                        value={formFecha}
                                        onChange={(e) => {
                                            setFormFecha(e.currentTarget.value);
                                            if (formErrors.fecha) setFormErrors({});
                                        }}
                                    />
                                    {formErrors.fecha && <span className="field-error">{formErrors.fecha}</span>}
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Hora</label>
                                    <input
                                        className={`form-input${formErrors.hora ? " field-error-input" : ""}`}
                                        type="time"
                                        value={formHora}
                                        onChange={(e) => {
                                            setFormHora(e.currentTarget.value);
                                            if (formErrors.hora) setFormErrors({});
                                        }}
                                    />
                                    {formErrors.hora && <span className="field-error">{formErrors.hora}</span>}
                                </div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
                                <label className="form-label">Motivo de la cita</label>
                                <textarea
                                    className="form-input"
                                    rows={3}
                                    value={formMotivo}
                                    onChange={(e) => setFormMotivo(e.currentTarget.value)}
                                    placeholder="Motivo de consulta..."
                                />
                            </div>
                            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                                <button type="button" className="btn btn-outline" onClick={() => setOpenCreate(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                                    {isSubmitting ? "Guardando..." : "Programar cita"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {deleteId && (
                <div className="modal-overlay" onClick={() => setDeleteId(null)}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 440 }}>
                        <div style={{ textAlign: "center", marginBottom: 20 }}>
                            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--danger-light)", margin: "0 auto 14px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <IcTrash size={22} style={{ color: "var(--danger)" }} />
                            </div>
                            <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 17, fontWeight: 700, marginBottom: 8 }}>Cancelar cita</h3>
                            <p style={{ color: "var(--text-secondary)", fontSize: 13.5 }}>¿Está seguro que desea cancelar esta cita?</p>
                        </div>
                        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                            <button className="btn btn-outline" onClick={() => setDeleteId(null)}>No, mantener</button>
                            <button className="btn btn-danger" onClick={() => { cancelAppointment(deleteId as string); setDeleteId(null); }}>Cancelar cita</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
