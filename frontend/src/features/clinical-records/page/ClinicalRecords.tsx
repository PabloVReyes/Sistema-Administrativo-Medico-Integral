import { useState, useEffect } from "react";
import { Group, Pagination, Select, Text } from "@mantine/core";
import { IcSearch, IcPlus, IcClipboard, IcEye } from "../../../components/Icons";
import { useClinicalRecordsStore } from "../store/clinical-records";
import { ClinicalRecord } from "../types/clinical-records";
import { formatDate } from "@/utils";

export const ClinicalRecords = () => {
    const fetchRecords = useClinicalRecordsStore((state) => state.fetchRecords);
    const records = useClinicalRecordsStore((state) => state.records);
    const total = useClinicalRecordsStore((state) => state.total);
    const totalPages = useClinicalRecordsStore((state) => state.totalPages);
    const page = useClinicalRecordsStore((state) => state.page);
    const limit = useClinicalRecordsStore((state) => state.limit);
    const setPage = useClinicalRecordsStore((state) => state.setPage);
    const setLimit = useClinicalRecordsStore((state) => state.setLimit);
    const setFilters = useClinicalRecordsStore((state) => state.setFilters);
    const filters = useClinicalRecordsStore((state) => state.filters);
    const patients = useClinicalRecordsStore((state) => state.patients);
    const fetchPatients = useClinicalRecordsStore((state) => state.fetchPatients);
    const createRecord = useClinicalRecordsStore((state) => state.createRecord);
    const updateRecord = useClinicalRecordsStore((state) => state.updateRecord);

    const isLoading = useClinicalRecordsStore((state) => state.isLoading);
    const isSubmitting = useClinicalRecordsStore((state) => state.isSubmitting);
    const error = useClinicalRecordsStore((state) => state.error);

    const [openCreate, setOpenCreate] = useState(false);
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [openEdit, setOpenEdit] = useState<ClinicalRecord | null>(null);

    const [formMedico, setFormMedico] = useState("");
    const [formArea, setFormArea] = useState("");
    const [formFecha, setFormFecha] = useState("");
    const [formMotivo, setFormMotivo] = useState("");
    const [formDiagnostico, setFormDiagnostico] = useState("");
    const [formTratamiento, setFormTratamiento] = useState("");
    const [formNotas, setFormNotas] = useState("");

    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        fetchRecords();
        fetchPatients();
    }, [fetchRecords, fetchPatients]);

    const validateRecord = (): boolean => {
        const next: Record<string, string> = {};
        let valid = true;

        const patientId = selectedPatientId ?? filters.patientId ?? "";
        if (!patientId) {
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
        if (!formMotivo.trim()) {
            next.motivo = "El motivo de consulta es obligatorio";
            valid = false;
        }

        setFormErrors(next);
        return valid;
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateRecord()) return;
        if (!formMedico || !formFecha || !formMotivo) return;

        const patientId = selectedPatientId ?? filters.patientId ?? "";
        if (!patientId) {
            setFormErrors({ paciente: "Seleccione un paciente" });
            return;
        }

        const created = await createRecord({
            patientId,
            medico: formMedico.trim(),
            area: formArea.trim(),
            fecha: formFecha,
            motivoConsulta: formMotivo.trim(),
            diagnostico: formDiagnostico.trim() || undefined,
            tratamiento: formTratamiento.trim() || undefined,
            notas: formNotas.trim() || undefined,
        });

        if (created) {
            setOpenCreate(false);
            setFormMedico("");
            setFormArea("");
            setFormFecha("");
            setFormMotivo("");
            setFormDiagnostico("");
            setFormTratamiento("");
            setFormNotas("");
            setFormErrors({});
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!openEdit) return;
        if (!validateRecord()) return;

        const updated = await updateRecord(openEdit.id, {
            medico: formMedico.trim(),
            area: formArea.trim(),
            fecha: formFecha,
            motivoConsulta: formMotivo.trim(),
            diagnostico: formDiagnostico.trim() || undefined,
            tratamiento: formTratamiento.trim() || undefined,
            notas: formNotas.trim() || undefined,
        });

        if (updated) {
            setOpenEdit(null);
            setFormErrors({});
        }
    };

    const areas = ["Medicina General", "Pediatría", "Ginecología", "Cardiología", "Dermatología"];

    return (
        <div>
            <div className="section-header">
                <div>
                    <h1 className="page-title">Expedientes clínicos</h1>
                    <p className="page-subtitle">{total} consultas registradas en el sistema</p>
                </div>
                <button className="btn btn-primary" onClick={() => setOpenCreate(true)}>
                    <IcPlus /> Nueva consulta
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <label className="form-label">Paciente</label>
                        <select
                            className={`form-input${formErrors.paciente ? " field-error-input" : ""}`}
                            value={selectedPatientId ?? ""}
                            onChange={(e) => {
                                setSelectedPatientId(e.currentTarget.value || null);
                                setFilters({ patientId: e.currentTarget.value || undefined });
                                if (formErrors.paciente) setFormErrors({});
                            }}
                        >
                            <option value="">Todos los pacientes</option>
                            {patients.map((p) => (
                                <option key={p.id} value={p.id}>{p.nombre}</option>
                            ))}
                        </select>
                        {formErrors.paciente && <span className="field-error">{formErrors.paciente}</span>}
                    </div>
                    <div className="search-bar" style={{ marginLeft: "auto" }}>
                        <IcSearch />
                        <input
                            className="search-input"
                            placeholder="Buscar médico, área, motivo o diagnóstico..."
                            value={filters.search ?? ""}
                            onChange={(e) => setFilters({ search: e.currentTarget.value })}
                        />
                    </div>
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
                            <th>Área</th>
                            <th>Motivo de consulta</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {records.map((r) => (
                            <tr key={r.id}>
                                <td><span className="mono" style={{ color: "var(--primary)", fontWeight: 600 }}>{r.id}</span></td>
                                <td style={{ fontWeight: 500 }}>{r.paciente}</td>
                                <td style={{ color: "var(--text-secondary)" }}>{r.medico}</td>
                                <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>{formatDate(r.fecha)}</td>
                                <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>{r.area}</td>
                                <td style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{r.motivoConsulta}</td>
                                <td>
                                    <div style={{ display: "flex", gap: 4 }}>
                                        <button className="btn-icon" title="Ver" onClick={() => {
                                            setFormMedico(r.medico);
                                            setFormArea(r.area);
                                            setFormFecha(r.fecha);
                                            setFormMotivo(r.motivoConsulta);
                                            setFormDiagnostico(r.diagnostico ?? "");
                                            setFormTratamiento(r.tratamiento ?? "");
                                            setFormNotas(r.notas ?? "");
                                            setOpenEdit(r);
                                        }}>
                                            <IcEye />
                                        </button>
                                        <button className="btn-icon" title="Editar" onClick={() => {
                                            setFormMedico(r.medico);
                                            setFormArea(r.area);
                                            setFormFecha(r.fecha);
                                            setFormMotivo(r.motivoConsulta);
                                            setFormDiagnostico(r.diagnostico ?? "");
                                            setFormTratamiento(r.tratamiento ?? "");
                                            setFormNotas(r.notas ?? "");
                                            setOpenEdit(r);
                                        }}>
                                            <IcClipboard />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {records.length === 0 && (
                            <tr>
                                <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: 32 }}>
                                    No se encontraron expedientes con esos criterios.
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
                    Mostrando {records.length} de {total} expedientes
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

            {/* Modal: nueva consulta / expediente */}
            {openCreate && (
                <div className="modal-overlay" onClick={() => setOpenCreate(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Registrar consulta clínica</div>
                        <form onSubmit={handleSave}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Paciente</label>
                                    <select
                                        className={`form-input${formErrors.paciente ? " field-error-input" : ""}`}
                                        value={selectedPatientId ?? ""}
                                        onChange={(e) => {
                                            setSelectedPatientId(e.currentTarget.value || null);
                                            if (formErrors.paciente) setFormErrors({});
                                        }}
                                    >
                                        <option value="">Seleccionar paciente</option>
                                        {patients.map((p) => (
                                            <option key={p.id} value={p.id}>{p.nombre}</option>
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
                                    <select className={`form-input${formErrors.area ? " field-error-input" : ""}`} value={formArea} onChange={(e) => {
                                        setFormArea(e.currentTarget.value);
                                        if (formErrors.area) setFormErrors({});
                                    }}>
                                        {areas.map((a) => (
                                            <option key={a} value={a}>{a}</option>
                                        ))}
                                    </select>
                                    {formErrors.area && <span className="field-error">{formErrors.area}</span>}
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Fecha</label>
                                    <input className={`form-input${formErrors.fecha ? " field-error-input" : ""}`} type="date" value={formFecha} onChange={(e) => {
                                        setFormFecha(e.currentTarget.value);
                                        if (formErrors.fecha) setFormErrors({});
                                    }} />
                                    {formErrors.fecha && <span className="field-error">{formErrors.fecha}</span>}
                                </div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
                                <label className="form-label">Motivo de consulta</label>
                                <textarea className={`form-input${formErrors.motivo ? " field-error-input" : ""}`} rows={3} value={formMotivo} onChange={(e) => {
                                    setFormMotivo(e.currentTarget.value);
                                    if (formErrors.motivo) setFormErrors({});
                                }} placeholder="Motivo de la consulta..." />
                                {formErrors.motivo && <span className="field-error">{formErrors.motivo}</span>}
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Diagnóstico</label>
                                    <input className="form-input" value={formDiagnostico} onChange={(e) => setFormDiagnostico(e.currentTarget.value)} />
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Tratamiento</label>
                                    <input className="form-input" value={formTratamiento} onChange={(e) => setFormTratamiento(e.currentTarget.value)} />
                                </div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
                                <label className="form-label">Notas</label>
                                <textarea className="form-input" rows={3} value={formNotas} onChange={(e) => setFormNotas(e.currentTarget.value)} placeholder="Notas médicas..." />
                            </div>
                            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                                <button type="button" className="btn btn-outline" onClick={() => setOpenCreate(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                                    {isSubmitting ? "Guardando..." : "Registrar consulta"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: editar expediente */}
            {openEdit && (
                <div className="modal-overlay" onClick={() => setOpenEdit(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Editar consulta: {openEdit.id}</div>
                        <form onSubmit={handleUpdate}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Médico</label>
                                    <input className={`form-input${formErrors.medico ? " field-error-input" : ""}`} value={formMedico} onChange={(e) => {
                                        setFormMedico(e.currentTarget.value);
                                        if (formErrors.medico) setFormErrors({});
                                    }} />
                                    {formErrors.medico && <span className="field-error">{formErrors.medico}</span>}
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Área</label>
                                    <select className={`form-input${formErrors.area ? " field-error-input" : ""}`} value={formArea} onChange={(e) => {
                                        setFormArea(e.currentTarget.value);
                                        if (formErrors.area) setFormErrors({});
                                    }}>
                                        {areas.map((a) => (
                                            <option key={a} value={a}>{a}</option>
                                        ))}
                                    </select>
                                    {formErrors.area && <span className="field-error">{formErrors.area}</span>}
                                </div>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Fecha</label>
                                    <input className={`form-input${formErrors.fecha ? " field-error-input" : ""}`} type="date" value={formFecha} onChange={(e) => {
                                        setFormFecha(e.currentTarget.value);
                                        if (formErrors.fecha) setFormErrors({});
                                    }} />
                                    {formErrors.fecha && <span className="field-error">{formErrors.fecha}</span>}
                                </div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
                                <label className="form-label">Motivo de consulta</label>
                                <textarea className={`form-input${formErrors.motivo ? " field-error-input" : ""}`} rows={3} value={formMotivo} onChange={(e) => {
                                    setFormMotivo(e.currentTarget.value);
                                    if (formErrors.motivo) setFormErrors({});
                                }} />
                                {formErrors.motivo && <span className="field-error">{formErrors.motivo}</span>}
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Diagnóstico</label>
                                    <input className="form-input" value={formDiagnostico} onChange={(e) => setFormDiagnostico(e.currentTarget.value)} />
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <label className="form-label">Tratamiento</label>
                                    <input className="form-input" value={formTratamiento} onChange={(e) => setFormTratamiento(e.currentTarget.value)} />
                                </div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
                                <label className="form-label">Notas</label>
                                <textarea className="form-input" rows={3} value={formNotas} onChange={(e) => setFormNotas(e.currentTarget.value)} />
                            </div>
                            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                                <button type="button" className="btn btn-outline" onClick={() => setOpenEdit(null)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                                    {isSubmitting ? "Guardando..." : "Guardar cambios"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
