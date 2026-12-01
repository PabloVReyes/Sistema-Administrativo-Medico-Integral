
import { useState, useEffect } from "react";
import {
    getBackupConfigApi,
    saveBackupConfigApi,
} from "../../../services/api";
import {
    IcDatabase,
    IcDownload,
    IcRefresh,
    IcAlert,
    IcCheck,
} from "../../../components/Icons";
import { useBackupStore } from "../store";

type Backup = {
    id: string;
    name: string;
    type: "DATABASE" | "FILES" | "FULL";
    status:
    | "PENDING"
    | "RUNNING"
    | "COMPLETED"
    | "FAILED"
    | "VERIFYING"
    | "VERIFIED"
    | "RESTORING";
    fileName?: string | null;
    filePath?: string | null;
    fileSize?: string | number | bigint | null;
    checksum?: string | null;
    compression?: string | null;
    encrypted?: boolean;
    startedAt?: string | null;
    completedAt?: string | null;
    duration?: number | null;
    verifiedAt?: string | null;
    errorMessage?: string | null;
    source?: string | null;
    createdById?: string | null;
    createdAt: string;
    updatedAt?: string;
};

type BackupConfig = {
    enabled: boolean;
    frequency: string;
    hour: string;
    lastRun?: string | null;
};

const formatFileSize = (value?: string | number | bigint | null): string => {
    if (value == null || value === "") return "—";

    const bytes = Number(value);

    if (!Number.isFinite(bytes) || bytes < 0) return "—";
    if (bytes === 0) return "0 Bytes";

    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1
    );

    const size = bytes / Math.pow(1024, index);

    return `${size.toLocaleString("es-MX", {
        maximumFractionDigits: 2,
        minimumFractionDigits: index === 0 ? 0 : 2,
    })} ${units[index]}`;
};

const formatDateTime = (date?: string | null): string => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleString("es-MX", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
};

const formatDate = (date?: string | null): string => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
};

const formatDuration = (duration?: number | null): string => {
    if (duration == null || duration < 0) return "—";

    if (duration < 1000) {
        return `${duration} ms`;
    }

    const totalSeconds = Math.floor(duration / 1000);

    if (totalSeconds < 60) {
        return `${totalSeconds} s`;
    }

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    if (minutes < 60) {
        return `${minutes} min ${seconds} s`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours} h ${remainingMinutes} min`;
};

const formatBackupName = (name?: string | null): string => {
    if (!name) return "Respaldo sin nombre";

    if (!name.startsWith("SAMI_")) return name;

    const timestamp = name.replace("SAMI_", "");

    // Convierte el formato generado por el sistema:
    // 2026-12-01T00-26-12-300Z
    // a un formato de fecha válido.
    const normalizedTimestamp = timestamp.replace(
        /T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/,
        "T$1:$2:$3.$4Z"
    );

    const parsed = new Date(normalizedTimestamp);

    if (!Number.isNaN(parsed.getTime())) {
        return `Respaldo SAMI · ${parsed.toLocaleString("es-MX", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })}`;
    }

    return name.replace("SAMI_", "Respaldo SAMI · ");
};

const formatBackupType = (type?: string): string => {
    switch (type) {
        case "DATABASE":
            return "Base de datos";
        case "FILES":
            return "Archivos";
        case "FULL":
            return "Completo";
        default:
            return type ?? "Desconocido";
    }
};

const formatBackupStatus = (status?: string): string => {
    switch (status) {
        case "PENDING":
            return "Pendiente";
        case "RUNNING":
            return "En proceso";
        case "COMPLETED":
            return "Completado";
        case "FAILED":
            return "Fallido";
        case "VERIFYING":
            return "Verificando";
        case "VERIFIED":
            return "Verificado";
        case "RESTORING":
            return "Restaurando";
        default:
            return status ?? "Desconocido";
    }
};

const getStatusBadge = (status?: string): string => {
    switch (status) {
        case "VERIFIED":
        case "COMPLETED":
            return "badge-success";
        case "FAILED":
            return "badge-danger";
        case "RUNNING":
        case "VERIFYING":
        case "RESTORING":
            return "badge-primary";
        case "PENDING":
        default:
            return "badge-muted";
    }
};

const formatBackupSource = (source?: string | null): string => {
    switch (source) {
        case "MANUAL":
            return "Manual";
        case "SCHEDULED":
            return "Programado";
        case "AUTOMATIC":
            return "Automático";
        default:
            return source ?? "No especificado";
    }
};

const formatCompression = (compression?: string | null): string => {
    if (!compression) return "Sin compresión";

    switch (compression.toLowerCase()) {
        case "gzip":
            return "GZIP";
        case "zip":
            return "ZIP";
        case "zstd":
            return "Zstandard";
        default:
            return compression.toUpperCase();
    }
};

const isBackupSuccessful = (backup: Backup): boolean => {
    return backup.status === "VERIFIED" || backup.status === "COMPLETED";
};

const getFrequencyLabel = (frequency?: string): string => {
    switch (frequency?.toLowerCase()) {
        case "diario":
            return "Diario";
        case "semanal":
            return "Semanal";
        case "mensual":
            return "Mensual";
        default:
            return frequency ?? "No configurado";
    }
};

export const Backups = () => {
    const [error, setError] = useState<string | null>(null);
    const [showRestoreModal, setShowRestoreModal] = useState<Backup | null>(null);
    const [creating, setCreating] = useState(false);
    const [created, setCreated] = useState(false);

    const [config, setConfig] = useState<BackupConfig | null>(null);
    const [configEditing, setConfigEditing] = useState(false);
    const [savingConfig, setSavingConfig] = useState(false);

    const [formFrequency, setFormFrequency] = useState("");
    const [formHour, setFormHour] = useState("");

    const CreateBackup = useBackupStore((state) => state.CreateBackup);
    const fetchBackups = useBackupStore((state) => state.fetchBackups);
    const backups = useBackupStore((state) => state.backups);
    const total = useBackupStore((state) => state.total);

    const typedBackups = backups as Backup[];

    useEffect(() => {
        fetchBackups();
    }, [fetchBackups]);

    useEffect(() => {
        const loadConfig = async () => {
            try {
                const response = await getBackupConfigApi();
                setConfig(response.data);

                setFormFrequency(response.data.frequency ?? "diario");
                setFormHour(response.data.hour ?? "02:00");
            } catch {
                setError("No se pudo cargar la configuración de respaldos automáticos");
            }
        };

        loadConfig();
    }, []);

    const handleCreate = async () => {
        try {
            setError(null);
            setCreated(false);
            setCreating(true);

            await CreateBackup();
            await fetchBackups();

            setCreated(true);
        } catch {
            setError("No se pudo crear el respaldo. Verifica el servicio de respaldos.");
        } finally {
            setCreating(false);
        }
    };

    const handleSaveConfig = async () => {
        try {
            setError(null);
            setSavingConfig(true);

            await saveBackupConfigApi({
                enabled: config?.enabled ?? true,
                frequency: formFrequency || config?.frequency || "diario",
                hour: formHour || config?.hour || "02:00",
            });

            const response = await getBackupConfigApi();
            setConfig(response.data);

            setFormFrequency(response.data.frequency ?? "diario");
            setFormHour(response.data.hour ?? "02:00");

            setConfigEditing(false);
        } catch {
            setError("No se pudo guardar la configuración de respaldos");
        } finally {
            setSavingConfig(false);
        }
    };

    const handleCancelConfig = () => {
        setConfigEditing(false);
        setFormFrequency(config?.frequency ?? "diario");
        setFormHour(config?.hour ?? "02:00");
    };

    const handleCopyChecksum = async (checksum?: string | null) => {
        if (!checksum) return;

        try {
            await navigator.clipboard.writeText(checksum);
        } catch {
            setError("No se pudo copiar el checksum al portapapeles");
        }
    };

    const successfulBackups = typedBackups.filter(isBackupSuccessful);

    const totalBackupSize = typedBackups.reduce((sum, backup) => {
        const size = Number(backup.fileSize ?? 0);
        return sum + (Number.isFinite(size) ? size : 0);
    }, 0);

    const latestBackup = typedBackups.length > 0
        ? typedBackups.reduce((latest, current) => {
            return new Date(current.createdAt).getTime() >
                new Date(latest.createdAt).getTime()
                ? current
                : latest;
        })
        : null;

    const stats = [
        {
            label: "Último respaldo",
            value: latestBackup
                ? formatDate(latestBackup.createdAt)
                : "—",
            sub: latestBackup
                ? formatDateTime(latestBackup.createdAt)
                : "Sin respaldos registrados",
            color: "var(--success)",
            bg: "var(--success-light)",
        },
        {
            label: "Total de respaldos",
            value: `${total}`,
            sub: "Registrados en el sistema",
            color: "var(--primary)",
            bg: "var(--primary-light)",
        },
        {
            label: "Espacio utilizado",
            value: formatFileSize(totalBackupSize),
            sub: "De los respaldos cargados",
            color: "var(--secondary)",
            bg: "var(--secondary-light)",
        },
    ];

    return (
        <div>
            <div className="section-header">
                <div>
                    <h1 className="page-title">Gestión de respaldos</h1>
                    <p className="page-subtitle">
                        Copias de seguridad y recuperación de la información del sistema
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={handleCreate}
                    disabled={creating}
                >
                    {creating ? (
                        <span style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                        }}>
                            <span style={{
                                width: 12,
                                height: 12,
                                border: "2px solid rgba(255,255,255,0.4)",
                                borderTopColor: "#fff",
                                borderRadius: "50%",
                                animation: "spin 0.7s linear infinite",
                                display: "inline-block",
                            }} />
                            Creando respaldo...
                        </span>
                    ) : (
                        <>
                            <IcDatabase size={13} />
                            Crear respaldo
                        </>
                    )}
                </button>
            </div>

            {created && (
                <div className="alert alert-success" style={{ marginBottom: 16 }}>
                    <IcCheck size={14} />
                    Respaldo creado exitosamente y registrado en el historial.
                </div>
            )}

            {error && (
                <div className="alert alert-warning" style={{ marginBottom: 16 }}>
                    <IcAlert size={14} />
                    {error}
                </div>
            )}

            {/* Configuración de respaldos automáticos */}
            <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-header" style={{ marginBottom: 14 }}>
                    <span className="card-title">
                        Programación de respaldos automáticos
                    </span>
                </div>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 12,
                    marginBottom: 14,
                }}>
                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                    }}>
                        <label style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: "var(--text-secondary)",
                            margin: 0,
                        }}>
                            Habilitado
                        </label>

                        <input
                            type="checkbox"
                            checked={config?.enabled ?? false}
                            disabled={!configEditing || !config}
                            onChange={(e) =>
                                setConfig((current) => current
                                    ? {
                                        ...current,
                                        enabled: e.currentTarget.checked,
                                    }
                                    : current
                                )
                            }
                        />
                    </div>

                    <div style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                    }}>
                        <label className="form-label">Frecuencia</label>

                        <select
                            className="form-input"
                            value={formFrequency || config?.frequency || "diario"}
                            disabled={!configEditing}
                            onChange={(e) => setFormFrequency(e.currentTarget.value)}
                        >
                            <option value="diario">Diario</option>
                            <option value="semanal">Semanal</option>
                            <option value="mensual">Mensual</option>
                        </select>
                    </div>

                    <div style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                    }}>
                        <label className="form-label">Hora</label>

                        <input
                            className="form-input"
                            type="time"
                            value={formHour || config?.hour || "02:00"}
                            disabled={!configEditing}
                            onChange={(e) => setFormHour(e.currentTarget.value)}
                        />
                    </div>
                </div>

                <div style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "end",
                    flexWrap: "wrap",
                }}>
                    {!configEditing ? (
                        <button
                            className="btn btn-outline"
                            onClick={() => setConfigEditing(true)}
                            disabled={!config}
                        >
                            Editar programación
                        </button>
                    ) : (
                        <>
                            <button
                                className="btn btn-outline"
                                onClick={handleCancelConfig}
                                disabled={savingConfig}
                            >
                                Cancelar
                            </button>

                            <button
                                className="btn btn-primary"
                                onClick={handleSaveConfig}
                                disabled={savingConfig}
                            >
                                {savingConfig ? "Guardando..." : "Guardar"}
                            </button>
                        </>
                    )}

                    <span style={{
                        fontSize: 11,
                        color: "var(--text-muted)",
                        marginLeft: 8,
                    }}>
                        Última ejecución: {formatDateTime(config?.lastRun)}
                    </span>
                </div>

                {config && (
                    <div style={{
                        display: "flex",
                        gap: 8,
                        alignItems: "center",
                        marginTop: 12,
                        fontSize: 12,
                        color: "var(--text-secondary)",
                    }}>
                        <span className={`badge ${config.enabled ? "badge-success" : "badge-muted"}`}>
                            {config.enabled ? "Programación activa" : "Programación deshabilitada"}
                        </span>

                        <span>
                            {getFrequencyLabel(config.frequency)} a las {config.hour}
                        </span>
                    </div>
                )}
            </div>

            {/* Estadísticas */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 12,
                marginBottom: 16,
            }}>
                {stats.map((stat, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon" style={{ background: stat.bg }}>
                            <IcDatabase size={20} style={{ color: stat.color }} />
                        </div>

                        <div>
                            <div className="stat-label">{stat.label}</div>

                            <div className="stat-value" style={{ fontSize: 20 }}>
                                {stat.value}
                            </div>

                            <div style={{
                                fontSize: 11,
                                color: "var(--text-muted)",
                                marginTop: 2,
                            }}>
                                {stat.sub}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Historial */}
            <div className="card">
                <div className="card-header">
                    <span className="card-title">Historial de respaldos</span>
                </div>

                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Fecha y hora</th>
                                <th>Tipo</th>
                                <th>Tamaño</th>
                                <th>Estado</th>
                                <th>Origen</th>
                                <th>Duración</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {typedBackups.map((backup) => (
                                <tr key={backup.id}>
                                    <td>
                                        <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: 3,
                                        }}>
                                            <span style={{
                                                fontSize: 12.5,
                                                fontWeight: 600,
                                            }}>
                                                {formatBackupName(backup.name)}
                                            </span>

                                            <span
                                                className="mono"
                                                style={{
                                                    fontSize: 10.5,
                                                    color: "var(--text-muted)",
                                                }}
                                            >
                                                {backup.fileName ?? "Archivo no especificado"}
                                            </span>
                                        </div>
                                    </td>

                                    <td>
                                        <span className="mono" style={{ fontSize: 12 }}>
                                            {formatDateTime(backup.createdAt)}
                                        </span>
                                    </td>

                                    <td>
                                        <span className="badge badge-muted">
                                            {formatBackupType(backup.type)}
                                        </span>
                                    </td>

                                    <td style={{ fontWeight: 600 }}>
                                        {formatFileSize(backup.fileSize)}
                                    </td>

                                    <td>
                                        <span className={`badge ${getStatusBadge(backup.status)}`}>
                                            {backup.status === "VERIFIED" || backup.status === "COMPLETED" ? (
                                                <IcCheck size={10} />
                                            ) : backup.status === "FAILED" ? (
                                                <IcAlert size={10} />
                                            ) : null}
                                            {" "}
                                            {formatBackupStatus(backup.status)}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={`badge ${backup.source === "MANUAL" ? "badge-primary" : "badge-muted"}`}>
                                            {formatBackupSource(backup.source)}
                                        </span>
                                    </td>

                                    <td>
                                        <span className="mono" style={{
                                            fontSize: 12,
                                            color: "var(--text-secondary)",
                                        }}>
                                            {formatDuration(backup.duration)}
                                        </span>
                                    </td>

                                    <td>
                                        <div style={{
                                            display: "flex",
                                            gap: 6,
                                            flexWrap: "wrap",
                                        }}>
                                            <button
                                                className="btn btn-outline btn-sm"
                                                disabled
                                                title="La descarga aún no está implementada"
                                            >
                                                <IcDownload size={12} />
                                                Descargar
                                            </button>

                                            {isBackupSuccessful(backup) && (
                                                <button
                                                    className="btn btn-sm"
                                                    style={{
                                                        background: "var(--warning-light)",
                                                        color: "var(--warning)",
                                                        border: "1px solid #fde68a",
                                                    }}
                                                    onClick={() => setShowRestoreModal(backup)}
                                                >
                                                    <IcRefresh size={12} />
                                                    Restaurar
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {typedBackups.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        style={{
                                            textAlign: "center",
                                            color: "var(--text-muted)",
                                            padding: 32,
                                        }}
                                    >
                                        No se encontraron respaldos registrados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 16,
                }}>
                    <div style={{
                        fontSize: 12.5,
                        color: "var(--text-muted)",
                    }}>
                        Mostrando {typedBackups.length} de {total} respaldos
                    </div>
                </div>
            </div>

            {/* Modal de restauración */}
            {showRestoreModal && (
                <div
                    className="modal-overlay"
                    onClick={() => setShowRestoreModal(null)}
                >
                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: 500 }}
                    >
                        <div style={{
                            textAlign: "center",
                            marginBottom: 20,
                        }}>
                            <div style={{
                                width: 60,
                                height: 60,
                                borderRadius: "50%",
                                background: "var(--warning-light)",
                                margin: "0 auto 14px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}>
                                <IcAlert size={26} style={{ color: "var(--warning)" }} />
                            </div>

                            <h3 style={{
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                                fontSize: 17,
                                fontWeight: 700,
                                marginBottom: 10,
                            }}>
                                ⚠️ Advertencia: Restaurar respaldo
                            </h3>

                            <div className="alert alert-warning" style={{
                                textAlign: "left",
                                marginBottom: 12,
                            }}>
                                <IcAlert size={13} />
                                <span>
                                    Esta operación <strong>reemplazará todos los datos actuales</strong>{" "}
                                    del sistema con los del respaldo seleccionado. Esta acción no puede deshacerse.
                                </span>
                            </div>

                            <p style={{
                                fontSize: 13,
                                color: "var(--text-secondary)",
                                marginBottom: 4,
                            }}>
                                <strong>Respaldo seleccionado:</strong>
                            </p>

                            <div style={{
                                padding: 12,
                                border: "1px solid var(--border)",
                                borderRadius: 8,
                                textAlign: "left",
                            }}>
                                <div style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    marginBottom: 6,
                                }}>
                                    {formatBackupName(showRestoreModal.name)}
                                </div>

                                <div style={{
                                    fontSize: 12,
                                    color: "var(--text-muted)",
                                    marginBottom: 4,
                                }}>
                                    Archivo: {showRestoreModal.fileName}
                                </div>

                                <div style={{
                                    fontSize: 12,
                                    color: "var(--text-muted)",
                                    marginBottom: 4,
                                }}>
                                    Tamaño: {formatFileSize(showRestoreModal.fileSize)}
                                </div>

                                <div style={{
                                    fontSize: 12,
                                    color: "var(--text-muted)",
                                    marginBottom: 4,
                                }}>
                                    Tipo: {formatBackupType(showRestoreModal.type)}
                                </div>

                                <div style={{
                                    fontSize: 12,
                                    color: "var(--text-muted)",
                                }}>
                                    Fecha: {formatDateTime(showRestoreModal.createdAt)}
                                </div>
                            </div>

                            {showRestoreModal.checksum && (
                                <div style={{
                                    marginTop: 12,
                                    textAlign: "left",
                                }}>
                                    <label className="form-label">
                                        SHA-256
                                    </label>

                                    <button
                                        className="btn btn-outline"
                                        style={{
                                            width: "100%",
                                            justifyContent: "flex-start",
                                            fontSize: 11,
                                            fontFamily: "monospace",
                                            wordBreak: "break-all",
                                            whiteSpace: "normal",
                                        }}
                                        onClick={() => handleCopyChecksum(showRestoreModal.checksum)}
                                        title="Copiar checksum"
                                    >
                                        {showRestoreModal.checksum}
                                    </button>
                                </div>
                            )}
                        </div>

                        <div style={{
                            display: "flex",
                            gap: 10,
                            justifyContent: "center",
                        }}>
                            <button
                                className="btn btn-outline"
                                onClick={() => setShowRestoreModal(null)}
                                style={{ flex: 1 }}
                            >
                                Cancelar
                            </button>

                            <button
                                className="btn btn-danger"
                                onClick={() => {
                                    // Aquí debe conectarse el endpoint real de restauración.
                                    setShowRestoreModal(null);
                                }}
                                style={{ flex: 1 }}
                            >
                                <IcRefresh size={12} />
                                Confirmar restauración
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>
                {`@keyframes spin { to { transform: rotate(360deg); } }`}
            </style>
        </div>
    );
};
