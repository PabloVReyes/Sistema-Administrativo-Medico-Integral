import { useState, useEffect } from "react";
import { auditLog as mockAuditLog } from "../../../data/mock";
import { getAuditLogsApi } from "../../../services/api";
import { IcSearch, IcCheck, IcX, IcDownload } from "../../../components/Icons";
import { useAuditStore } from "../store/audit.store";

export default function Audit() {
    const fetchAudit = useAuditStore((state) => (state.fetchAuditLogs))
    const logs = useAuditStore((state) => state.logs)
    const total = useAuditStore((state) => state.total)
    const setFilters = useAuditStore((state) => state.setFilters)
    const filters = useAuditStore((state) => state.filters)
    
    const [filterModulo, setFilterModulo] = useState("");
    const [filterResultado, setFilterResultado] = useState("");
    const [records, setRecords] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [limit] = useState(50);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchAudit()
    }, [])

    console.log(logs)

    const modulos = Array.from(new Set(records.map((a) => a.modulo))).sort();

    return (
        <div>
            <div className="section-header">
                <div>
                    <h1 className="page-title">Auditoría del sistema</h1>
                    <p className="page-subtitle">Registro de todas las actividades realizadas</p>
                </div>
                <button className="btn btn-outline"><IcDownload size={13} /> Exportar</button>
            </div>

            {error && <div className="alert alert-warning">{error}</div>}

            {/* Summary */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
                {[
                    { label: "Total de eventos", value: total, color: "var(--primary)", bg: "var(--primary-light)" },
                    {
                        label: "Exitosos",
                        value: total - 2,
                        color: "var(--success)",
                        bg: "var(--success-light)",
                    },
                    {
                        label: "Rechazados",
                        value: 2,
                        color: "var(--danger)",
                        bg: "var(--danger-light)",
                    },
                    {
                        label: "Usuarios activos",
                        value: new Set(records.map((a) => a.usuario)).size,
                        color: "var(--secondary)",
                        bg: "var(--secondary-light)",
                    },
                ].map((s, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon" style={{ background: s.bg }}>
                            <span style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</span>
                        </div>
                        <div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card">
                {/* Filters */}
                <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
                    <div className="search-bar">
                        <IcSearch />
                        <input
                            className="search-input"
                            placeholder="Buscar usuario o acción..."
                            value={filters.search ?? ""}
                            onChange={(e) => setFilters({ search: e.currentTarget.value })}
                        />
                    </div>
                    <select
                        className="form-select"
                        style={{ width: 160 }}
                        value={filterModulo}
                        onChange={(e) => setFilterModulo(e.currentTarget.value)}
                    >
                        <option value="">Todos los módulos</option>
                        {modulos.map((m) => (
                            <option key={m}>{m}</option>
                        ))}
                    </select>
                    <select
                        className="form-select"
                        style={{ width: 150 }}
                        value={filterResultado}
                        onChange={(e) => setFilterResultado(e.currentTarget.value)}
                    >
                        <option value="">Todos los resultados</option>
                        <option value="Exitoso">Éxito</option>
                        <option value="Fallido">Fallido</option>
                    </select>
                </div>

                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha y hora</th>
                                <th>Usuario</th>
                                <th>Acción</th>
                                <th>Módulo</th>
                                <th>Recurso</th>
                                <th>Dirección IP</th>
                                <th>Resultado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((a, i) => (
                                <tr key={i}>
                                    <td>
                                        <span className="mono" style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                                            {new Date(a.createdAt ?? a.fecha).toLocaleString("es-MX", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <div style={{
                                                width: 26, height: 26, borderRadius: "50%",
                                                background: "var(--primary-light)", color: "var(--primary)",
                                                display: "flex", alignItems: "center", justifyContent: "center",
                                                fontSize: 10, fontWeight: 700,
                                            }}>
                                                {String(a.usuario ?? "?").slice(0, 2).toUpperCase()}
                                            </div>
                                            <span className="mono" style={{ fontSize: 12.5, fontWeight: 500 }}>{a.usuario}</span>
                                        </div>
                                    </td>
                                    <td style={{ fontWeight: 500, fontSize: 13 }}>{a.accion}</td>
                                    <td><span className="badge badge-primary">{a.modulo}</span></td>
                                    <td><span className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{a.recurso ?? "-"}</span></td>
                                    <td><span className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{a.ip ?? "-"}</span></td>
                                    <td>
                                        <div style={{
                                            display: "inline-flex", alignItems: "center", gap: 5,
                                            padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                                            background: a.resultado === "Exitoso" ? "var(--success-light)" : "var(--danger-light)",
                                            color: a.resultado === "Exitoso" ? "#15803d" : "#991b1b",
                                        }}>
                                            {a.resultado === "Exitoso" ? <IcCheck size={11} /> : <IcX size={11} />}
                                            {a.resultado}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {logs.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: 32 }}>
                                        No se encontraron registros de auditoría con esos criterios.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
                    <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                        Mostrando {logs.length} de {total} registros
                    </div>
                    <div className="pagination">
                        {[1, 2, 3, "...", Math.ceil(total / limit) || 1].map((p, i) => (
                            <button key={i} className={`page-btn${p === page ? " active" : ""}`} onClick={() => p === "..." ? null : setPage(p as number)}>
                                {p}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
