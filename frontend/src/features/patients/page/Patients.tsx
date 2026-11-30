import { useState, useEffect, useRef } from "react";
import { IcSearch, IcPlus, IcEye, IcEdit, IcTrash, IcClipboard, IcFilter } from "../../../components/Icons";
import { usePatientsStore } from "../store";
import { Patient } from "../types";
import { formatDate } from "@/utils";
import { Group, Pagination, Select, Text, TextInput } from "@mantine/core";

interface PatientsProps {
    onNewPatient: () => void;
    onViewRecord: (id: string) => void;
}

function StatusBadge({ estado }: { estado: string }) {
    const map: Record<string, string> = {
        "Confirmada": "badge-success",
        "Atendida": "badge-info",
        "Pendiente": "badge-warning",
        "Cancelada": "badge-danger",
    };
    const className = map[estado] || "badge-muted";
    return <span className={`badge ${className}`}>{estado}</span>;
}

function SexoBadge({ sexo }: { sexo: string }) {
    const map: Record<string, { l: string; bg: string; color: string }> = {
        "Femenino": { l: "F", bg: "#fce7f3", color: "#9d174d" },
        "Masculino": { l: "M", bg: "#dbeafe", color: "#1e40af" },
    };
    const style = map[sexo] || { bg: "var(--border-light)", color: "var(--text-muted)" };
    return <span style={{ display: "inline-block", width: 24, height: 24, borderRadius: 6, textAlign: "center", lineHeight: "24px", fontSize: 11, fontWeight: 700, background: style.bg, color: style.color }}>{style.l}</span>;
}

export const Patients = ({ onNewPatient, onViewRecord }: PatientsProps) => {
    const fetchPatients = usePatientsStore((state) => state.fetchPatients)
    const patients = usePatientsStore((state) => state.patients)
    const total = usePatientsStore((state) => state.total)
    const totalPages = usePatientsStore((state) => state.totalPages)
    const firstItem = usePatientsStore((state) => state.firstItem)
    const lastItem = usePatientsStore((state) => state.lastItem)

    const search = usePatientsStore((state) => state.search)
    const setSearch = usePatientsStore((state) => state.setSearch)

    const isLoading = usePatientsStore((state) => state.isLoading)
    const limit = usePatientsStore((state) => state.limit)
    const setLimit = usePatientsStore((state) => state.setLimit)
    const page = usePatientsStore((store) => store.page)
    const setPage = usePatientsStore((store) => store.setPage)

    const [deleteModal, setDeleteModal] = useState<string | null>(null);

    useEffect(() => {
        fetchPatients()
    }, [fetchPatients]);

    const [searchValue, setSearchValue] = useState(search);
    const isInitialRender = useRef(true);

    useEffect(() => {
        // Evitar ejecutar la búsqueda inicial nuevamente
        if (isInitialRender.current) {
            isInitialRender.current = false;
            return;
        }

        const timeout = setTimeout(() => {
            setSearch(searchValue);
        }, 350);

        return () => clearTimeout(timeout);
    }, [searchValue, setSearch]);

    return (
        <div>
            <div className="section-header">
                <div>
                    <h1 className="page-title">Pacientes</h1>
                    <p className="page-subtitle">{patients.length} pacientes registrados en el sistema</p>
                </div>
                <button className="btn btn-primary" onClick={onNewPatient}>
                    <IcPlus /> Nuevo paciente
                </button>
            </div>

            <div className="card">
                {/* Toolbar */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
                    <TextInput
                        placeholder="Buscar por nombre, ID, CURP..."
                        w={400}
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.currentTarget.value)}
                    />
                    <div style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--text-muted)" }}>
                        {patients.length} resultado{patients.length !== 1 ? "s" : ""}
                    </div>
                </div>

                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre completo</th>
                                <th>F. Nacimiento</th>
                                <th>Sexo</th>
                                <th>Teléfono</th>
                                <th>CURP</th>
                                <th>F. Registro</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {patients.map((p: Patient) => (
                                <tr key={p.id}>
                                    <td><span className="mono" style={{ color: "var(--primary)", fontWeight: 600 }}>{p.id}</span></td>
                                    <td style={{ fontWeight: 500 }}>{p.nombre} {p.apellidos}</td>
                                    <td style={{ color: "var(--text-secondary)" }}>{formatDate(p.fechaNacimiento)}</td>
                                    <td>
                                        <SexoBadge sexo={p.sexo} />
                                    </td>
                                    <td className="mono" style={{ fontSize: 12.5 }}>{p.telefono}</td>
                                    <td><span className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{p.curp}</span></td>
                                    <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>{formatDate(p.createdAt)}</td>
                                    <td>
                                        <span className={`badge ${p.estado === "Activo" ? "badge-success" : "badge-muted"}`}>
                                            {p.estado}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: "flex", gap: 4 }}>
                                            <button className="btn-icon" title="Ver"><IcEye /></button>
                                            <button className="btn-icon" title="Editar"><IcEdit /></button>
                                            <button className="btn-icon" title="Ver expediente" onClick={() => onViewRecord?.(p.id)}>
                                                <IcClipboard />
                                            </button>
                                            <button
                                                className="btn-icon"
                                                title="Eliminar"
                                                style={{ color: "var(--danger)" }}
                                                onClick={() => setDeleteModal(p.id)}
                                            >
                                                <IcTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {patients.length === 0 && (
                                <tr>
                                    <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: 32 }}>
                                        No se encontraron pacientes con esos criterios.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <Group justify="space-between" mt="md">
                    {/* Límite de registros */}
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

                    {/* Información de registros */}
                    <Text size="xs" c="dimmed">
                        Mostrando {firstItem} a {lastItem} de {total} pacientes
                    </Text>

                    {/* Paginación */}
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

            {/* Delete confirmation modal */}
            {deleteModal && (
                <div className="modal-overlay" onClick={() => setDeleteModal(null)}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
                        <div style={{ textAlign: "center", marginBottom: 20 }}>
                            <div style={{
                                width: 56, height: 56, borderRadius: "50%",
                                background: "var(--danger-light)", margin: "0 auto 14px",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                                <IcTrash size={22} style={{ color: "var(--danger)" }} />
                            </div>
                            <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 17, fontWeight: 700, marginBottom: 8 }}>
                                Eliminar paciente
                            </h3>
                            <p style={{ color: "var(--text-secondary)", fontSize: 13.5 }}>
                                ¿Está seguro que desea eliminar el paciente <strong>{deleteModal}</strong>? Esta acción no puede deshacerse.
                            </p>
                        </div>
                        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                            <button className="btn btn-outline" onClick={() => setDeleteModal(null)}>Cancelar</button>
                            <button className="btn btn-danger" onClick={() => setDeleteModal(null)}>
                                <IcTrash size={13} /> Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}