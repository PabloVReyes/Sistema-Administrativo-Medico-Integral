import { useState, useEffect } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid,
} from "recharts";
import { IcDownload, IcChart, IcFilter } from "../../../components/Icons";
import { useReportsStore } from "../store/reports";
import {
    ActivityReport,
    AppointmentsReport,
    PatientsReport,
    ReportType,
} from "../types/reports";
import { formatDate } from "@/utils";

export const Reports = () => {
    const filters = useReportsStore((state) => state.filters);
    const setFilters = useReportsStore((state) => state.setFilters);
    const fetchAppointmentsReport = useReportsStore((state) => state.fetchAppointmentsReport);
    const fetchPatientsReport = useReportsStore((state) => state.fetchPatientsReport);
    const fetchActivityReport = useReportsStore((state) => state.fetchActivityReport);

    const appointments = useReportsStore((state) => state.appointments) as AppointmentsReport | null;
    const patients = useReportsStore((state) => state.patients) as PatientsReport | null;
    const activity = useReportsStore((state) => state.activity) as ActivityReport | null;

    const isLoading = useReportsStore((state) => state.isLoading);
    const error = useReportsStore((state) => state.error);

    const [hasResults, setHasResults] = useState(false);
    const [tipoReporte, setTipoReporte] = useState<ReportType>(filters.type || "appointments");
    const [fechaInicio, setFechaInicio] = useState(filters.start || "");
    const [fechaFin, setFechaFin] = useState(filters.end || "");

    useEffect(() => {
        if (!hasResults) return;
        if (tipoReporte === "appointments") fetchAppointmentsReport();
        if (tipoReporte === "patients") fetchPatientsReport();
        if (tipoReporte === "activity") fetchActivityReport();
    }, [hasResults, tipoReporte, fetchAppointmentsReport, fetchPatientsReport, fetchActivityReport]);

    const handleConsultar = () => {
        setFilters({ start: fechaInicio || undefined, end: fechaFin || undefined, type: tipoReporte });
        setHasResults(true);
    };

    const byEstadoData: { label: string; total: number }[] =
        tipoReporte === "appointments" && appointments
            ? appointments.byEstado.map((e) => ({ label: e.estado, total: e.total }))
            : tipoReporte === "patients" && patients
            ? patients.byEstado.map((e) => ({ label: e.estado, total: e.total }))
            : tipoReporte === "activity" && activity
            ? activity.byResultado.map((e) => ({ label: e.resultado, total: e.total }))
            : [];

    const byAreaData: { area: string; total: number }[] | undefined =
        tipoReporte === "appointments" ? appointments?.byArea : undefined;
    const medicosData: { medico: string; total: number }[] | undefined =
        tipoReporte === "appointments" ? appointments?.topMedicos : undefined;
    const porMesData: { fecha: string; total: number }[] | undefined =
        tipoReporte === "patients" ? patients?.porMes : undefined;
    const byModuloData: { modulo: string; total: number }[] | undefined =
        tipoReporte === "activity" ? activity?.byModulo : undefined;
    const topUsuariosData: { usuario: string; total: number }[] | undefined =
        tipoReporte === "activity" ? activity?.topUsuarios : undefined;

    const stats =
        tipoReporte === "appointments" && appointments
            ? [
                { label: "Total de citas", value: String(appointments.total) },
                { label: "Por área", value: String(appointments.byArea.length) },
                { label: "Médicos con citas", value: String(appointments.topMedicos.length) },
                { label: "Estados", value: String(appointments.byEstado.length) },
              ]
            : tipoReporte === "patients" && patients
            ? [
                { label: "Total de pacientes", value: String(patients.total) },
                { label: "Estados", value: String(patients.byEstado.length) },
                { label: "Meses con registros", value: String(patients.porMes.length) },
                { label: "Rango", value: fechaInicio && fechaFin ? `${formatDate(fechaInicio)} - ${formatDate(fechaFin)}` : "Todo" },
              ]
            : [
                { label: "Eventos de auditoría", value: String(activity?.total ?? 0) },
                { label: "Módulos", value: String(activity?.byModulo.length ?? 0) },
                { label: "Usuarios activos", value: String(activity?.topUsuarios.length ?? 0) },
                { label: "Rango", value: fechaInicio && fechaFin ? `${formatDate(fechaInicio)} - ${formatDate(fechaFin)}` : "Todo" },
              ];

    const rows =
        tipoReporte === "appointments"
            ? (appointments?.topMedicos ?? []).map((m, i) => {
                const area = (appointments?.byArea ?? []).find((a) => a.area === m.medico);
                return (
                    <tr key={i}>
                        <td style={{ fontWeight: 500 }}>{m.medico}</td>
                        <td>{m.total}</td>
                        <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>{area?.area ?? "-"}</td>
                        <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>-</td>
                        <td style={{ fontWeight: 600 }}>{m.total}</td>
                    </tr>
                );
              })
            : tipoReporte === "patients"
            ? (patients?.porMes ?? []).map((p, i) => (
                <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{formatDate(p.fecha)}</td>
                    <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>-</td>
                    <td style={{ fontWeight: 600 }}>{p.total}</td>
                </tr>
              ))
            : (activity?.topUsuarios ?? []).map((u, i) => (
                <tr key={i}>
                    <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>-</td>
                    <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>-</td>
                    <td style={{ fontWeight: 500 }}>{u.usuario}</td>
                    <td style={{ fontWeight: 600 }}>{u.total}</td>
                </tr>
              ));

    return (
        <div>
            <div className="section-header">
                <div>
                    <h1 className="page-title">Reportes institucionales</h1>
                    <p className="page-subtitle">Consulta y exportación de información estadística</p>
                </div>
                <button className="btn btn-outline">
                    <IcDownload size={13} /> Exportar
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {/* Filter card */}
            <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-header" style={{ marginBottom: 14 }}>
                    <span className="card-title">Parámetros del reporte</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 14 }}>
                    <div>
                        <label className="form-label">Fecha inicial</label>
                        <input className="form-input" type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
                    </div>
                    <div>
                        <label className="form-label">Fecha final</label>
                        <input className="form-input" type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <label className="form-label">Tipo de reporte</label>
                        <select className="form-input" value={tipoReporte} onChange={(e) => setTipoReporte(e.target.value as ReportType)}>
                            {[
                                { value: "appointments", label: "Citas médicas" },
                                { value: "patients", label: "Pacientes registrados" },
                                { value: "activity", label: "Actividad de usuarios (auditoría)" },
                            ].map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ display: "flex", alignItems: "end", gap: 10 }}>
                        <button className="btn btn-primary" onClick={handleConsultar} disabled={isLoading}>
                            <IcFilter size={13} /> {isLoading ? "Consultando..." : "Consultar"}
                        </button>
                        <button className="btn btn-secondary" onClick={handleConsultar} disabled={isLoading}>
                            <IcChart size={13} /> Generar reporte
                        </button>
                    </div>
                </div>
            </div>

            {!hasResults && (
                <div className="card" style={{ textAlign: "center", padding: "60px 0" }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
                    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
                        Configure los parámetros y consulte el reporte
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                        Seleccione el rango de fechas y tipo de reporte, luego haga clic en "Consultar".
                    </div>
                </div>
            )}

            {hasResults && (
                <>
                    {/* Summary stats */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
                        {stats.map((s, i) => (
                            <div key={i} className="stat-card">
                                <div>
                                    <div className="stat-label">{s.label}</div>
                                    <div className="stat-value" style={{ fontSize: 22 }}>{s.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Charts */}
                    <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16, marginBottom: 16 }}>
                        <div className="card">
                            <div className="card-header">
                                <span className="card-title">{tipoReporte === "appointments" ? "Citas por estado" : tipoReporte === "patients" ? "Pacientes por estado" : "Eventos por resultado"}</span>
                            </div>
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={byEstadoData} layout="vertical" barSize={24}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                    <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                                    <YAxis type="category" dataKey="label" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={130} />
                                    <Tooltip contentStyle={{ border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                                    <Bar dataKey="total" name="Total" fill="#0891b2" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <span className="card-title">
                                    {tipoReporte === "appointments" ? "Top médicos" : tipoReporte === "patients" ? "Registro por mes" : "Actividad por módulo"}
                                </span>
                            </div>
                            <ResponsiveContainer width="100%" height={260}>
                                {tipoReporte === "appointments" && medicosData ? (
                                    <BarChart data={medicosData} layout="vertical" barSize={24}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                        <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                                        <YAxis type="category" dataKey="medico" tick={{ fontSize: 10, fill: "#475569" }} axisLine={false} tickLine={false} width={130} />
                                        <Tooltip contentStyle={{ border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                                        <Bar dataKey="total" name="Citas" fill="#16a34a" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                ) : tipoReporte === "patients" && porMesData ? (
                                    <LineChart data={porMesData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                        <XAxis dataKey="fecha" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                                        <Tooltip contentStyle={{ border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                                        <Line type="monotone" dataKey="total" stroke="#1a3a5c" strokeWidth={2} name="Pacientes" dot={false} />
                                    </LineChart>
                                ) : (
                                    <BarChart data={byModuloData} layout="vertical" barSize={24}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                        <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                                        <YAxis type="category" dataKey="modulo" tick={{ fontSize: 10, fill: "#475569" }} axisLine={false} tickLine={false} width={130} />
                                        <Tooltip contentStyle={{ border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                                        <Bar dataKey="total" name="Eventos" fill="#0284c7" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                )}
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Results table */}
                    <div className="card">
                        <div className="card-header">
                            <span className="card-title">Detalle del reporte</span>
                            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                {tipoReporte === "appointments" ? "Citas" : tipoReporte === "patients" ? "Pacientes" : "Actividad"}
                            </span>
                        </div>
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        {tipoReporte === "appointments" ? (
                                            <>
                                                <th>Médico</th>
                                                <th>Citas</th>
                                                <th>Área</th>
                                                <th>Estado</th>
                                                <th>Total</th>
                                            </>
                                        ) : tipoReporte === "patients" ? (
                                            <>
                                                <th>Fecha</th>
                                                <th>Estado</th>
                                                <th>Total</th>
                                            </>
                                        ) : (
                                            <>
                                                <th>Módulo</th>
                                                <th>Resultado</th>
                                                <th>Usuario</th>
                                                <th>Total</th>
                                            </>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.length > 0 ? rows : (
                                        <tr>
                                            <td colSpan={4} style={{ textAlign: "center", color: "var(--text-muted)", padding: 32 }}>
                                                No hay datos disponibles para el rango seleccionado.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
