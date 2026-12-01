import { useState, useEffect } from "react";
import { IcSearch, IcUsers, IcCalendar, IcLock } from "../../../components/Icons";
import { useSearchStore } from "../store/search";
import { SearchItem } from "../types/search";

type SearchSection = {
    title: string;
    icon: React.ReactNode;
    items: SearchItem[];
    empty: string;
};

type DataRecord = Record<string, unknown>;

const excludedFields = [
    "password",
    "passwordHash",
    "token",
    "accessToken",
    "refreshToken",
];

const formatLabel = (key: string): string => {
    const labels: Record<string, string> = {
        id: "ID",
        nombre: "Nombre",
        nombres: "Nombres",
        apellidos: "Apellidos",
        nombreCompleto: "Nombre completo",
        paciente: "Paciente",
        pacienteId: "ID del paciente",
        nombrePaciente: "Paciente",
        pacienteNombre: "Paciente",
        medico: "Médico",
        medicoId: "ID del médico",
        nombreMedico: "Médico",
        doctor: "Doctor",
        doctorId: "ID del doctor",
        fecha: "Fecha",
        fechaCita: "Fecha de cita",
        fechaNacimiento: "Fecha de nacimiento",
        hora: "Hora",
        horaCita: "Hora de cita",
        estado: "Estado",
        status: "Estado",
        telefono: "Teléfono",
        email: "Correo electrónico",
        direccion: "Dirección",
        curp: "CURP",
        rfc: "RFC",
        username: "Usuario",
        isActive: "Activo",
        createdAt: "Fecha de creación",
        updatedAt: "Última actualización",
        department: "Departamento",
        departmentId: "ID de departamento",
        especialidad: "Especialidad",
        motivo: "Motivo",
        consultorio: "Consultorio",
        observaciones: "Observaciones",
        diagnostico: "Diagnóstico",
        tratamiento: "Tratamiento",
    };

    if (labels[key]) return labels[key];

    return key
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const isEmptyValue = (value: unknown): boolean => {
    return (
        value === null ||
        value === undefined ||
        value === ""
    );
};

/**
 * Convierte valores a texto legible.
 * Maneja strings, números, fechas, objetos y arreglos.
 */
const formatValue = (value: unknown): string => {
    if (isEmptyValue(value)) return "—";

    if (typeof value === "boolean") {
        return value ? "Sí" : "No";
    }

    if (typeof value === "string" || typeof value === "number") {
        return String(value);
    }

    if (value instanceof Date) {
        return value.toLocaleString("es-MX");
    }

    if (Array.isArray(value)) {
        return value
            .map((element) => formatValue(element))
            .filter(Boolean)
            .join(", ");
    }

    if (typeof value === "object") {
        const obj = value as DataRecord;

        // Manejo de objetos de pacientes, médicos y departamentos
        const fullName = [
            obj.nombre,
            obj.nombres,
            obj.apellidos,
        ]
            .filter(
                (part) =>
                    typeof part === "string" &&
                    part.trim() !== ""
            )
            .join(" ");

        if (fullName) return fullName;

        // Si tiene una propiedad descriptiva
        if (typeof obj.name === "string") return obj.name;
        if (typeof obj.nombreCompleto === "string") return obj.nombreCompleto;
        if (typeof obj.descripcion === "string") return obj.descripcion;

        // Fallback para objetos no reconocidos
        return Object.entries(obj)
            .filter(([key]) => !excludedFields.includes(key))
            .map(([key, val]) => `${formatLabel(key)}: ${formatValue(val)}`)
            .join(" | ");
    }

    return String(value);
};

/**
 * Obtiene el nombre de la persona relacionada con una cita.
 */
const getAppointmentPatientName = (record: DataRecord): string | null => {
    const possibleFields = [
        "paciente",
        "nombrePaciente",
        "pacienteNombre",
        "nombre_completo",
        "nombreCompleto",
    ];

    for (const field of possibleFields) {
        const value = record[field];

        if (typeof value === "string" && value.trim()) {
            // Evitar usar un UUID como nombre
            if (
                /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(value.trim())
            ) {
                continue;
            }

            return value;
        }

        if (value && typeof value === "object" && !Array.isArray(value)) {
            const patient = value as DataRecord;

            const fullName = [
                patient.nombre,
                patient.nombres,
                patient.apellidos,
            ]
                .filter(
                    (part) =>
                        typeof part === "string" &&
                        part.trim() !== ""
                )
                .join(" ");

            if (fullName) return fullName;

            if (typeof patient.nombreCompleto === "string") {
                return patient.nombreCompleto;
            }

            if (typeof patient.name === "string") {
                return patient.name;
            }
        }
    }

    return null;
};

/**
 * Determina el título principal de cada resultado.
 */
const getPrimaryName = (
    item: SearchItem,
    sectionTitle: string
): string => {
    const record = item as unknown as DataRecord;

    if (sectionTitle === "Citas médicas") {
        const patientName = getAppointmentPatientName(record);

        if (patientName) return patientName;

        return `Cita #${record.id ?? "—"}`;
    }

    const fullName = [
        record.nombre,
        record.nombres,
        record.apellidos,
    ]
        .filter(
            (part) =>
                typeof part === "string" &&
                part.trim() !== ""
        )
        .join(" ");

    if (fullName) return fullName;

    if (typeof record.nombreCompleto === "string") {
        return record.nombreCompleto;
    }

    if (typeof record.username === "string") {
        return record.username;
    }

    if (typeof record.subtitle === "string") {
        return record.subtitle;
    }

    return String(record.id ?? "Registro");
};

/**
 * Obtiene todos los campos visibles del registro.
 */
const getDisplayFields = (
    item: SearchItem
): [string, unknown][] => {
    const record = item as unknown as DataRecord;

    const hiddenFields = [
        "password",
        "passwordHash",
        "token",
        "accessToken",
        "refreshToken",
    ];

    return Object.entries(record).filter(
        ([key, value]) =>
            !hiddenFields.includes(key) &&
            !isEmptyValue(value)
    );
};

export const Search = () => {
    const query = useSearchStore((state) => state.query);
    const setQuery = useSearchStore((state) => state.setQuery);
    const results = useSearchStore((state) => state.results);
    const search = useSearchStore((state) => state.search);
    const isLoading = useSearchStore((state) => state.isLoading);
    const error = useSearchStore((state) => state.error);

    const [inputValue, setInputValue] = useState(query);

    useEffect(() => {
        setInputValue(query);
    }, [query]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setQuery(inputValue);
        search();
    };

    const sections: SearchSection[] = [
        {
            title: "Pacientes",
            icon: <IcUsers size={14} />,
            items: results?.results.pacientes ?? [],
            empty: "No se encontraron pacientes",
        },
        {
            title: "Citas médicas",
            icon: <IcCalendar size={14} />,
            items: results?.results.citas ?? [],
            empty: "No se encontraron citas",
        },
        {
            title: "Usuarios",
            icon: <IcLock size={14} />,
            items: results?.results.usuarios ?? [],
            empty: "No se encontraron usuarios",
        },
    ];

    const total = results?.total ?? 0;

    return (
        <div
            style={{
                width: "100%",
                minWidth: 0,
                height: "auto",
            }}
        >
            {/* Encabezado */}
            <div className="section-header">
                <div>
                    <h1 className="page-title">Búsqueda rápida</h1>
                    <p className="page-subtitle">
                        Busque pacientes, citas y usuarios desde un solo lugar
                    </p>
                </div>
            </div>

            {/* Error */}
            {error && <div className="alert alert-danger">{error}</div>}

            {/* Buscador */}
            <div
                className="card"
                style={{
                    marginBottom: 20,
                    width: "100%",
                    height: "auto",
                    minHeight: 0,
                    boxSizing: "border-box",
                }}
            >
                <form
                    onSubmit={handleSubmit}
                    style={{
                        display: "flex",
                        gap: 10,
                        alignItems: "flex-end",
                        width: "100%",
                    }}
                >
                    <div
                        className="search-bar"
                        style={{
                            flex: 1,
                            minWidth: 0,
                        }}
                    >
                        <IcSearch />

                        <input
                            className="search-input"
                            style={{
                                width: "100%",
                                minWidth: 0,
                            }}
                            placeholder="Nombre, CURP, ID de cita, usuario..."
                            value={inputValue}
                            onChange={(e) =>
                                setInputValue(e.currentTarget.value)
                            }
                        />
                    </div>

                    <button
                        className="btn btn-primary"
                        disabled={isLoading || !inputValue.trim()}
                        style={{ flexShrink: 0 }}
                    >
                        {isLoading ? (
                            "Buscando..."
                        ) : (
                            <>
                                <IcSearch size={13} />
                                Buscar
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* Resumen de resultados */}
            {results && (
                <div
                    style={{
                        fontSize: 12.5,
                        color: "var(--text-muted)",
                        marginBottom: 12,
                    }}
                >
                    {total} resultado{total !== 1 ? "s" : ""} para “{query}”
                </div>
            )}

            {/* Secciones de resultados */}
            {results && (
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 16,
                        width: "100%",
                        minWidth: 0,
                        alignItems: "stretch",
                    }}
                >
                    {sections.map((section) => (
                        <div
                            key={section.title}
                            className="card"
                            style={{
                                margin: 0,
                                padding: "16px 20px",
                                width: "100%",
                                height: "auto",
                                minHeight: 0,
                                maxHeight: "none",
                                flex: "0 0 auto",
                                alignSelf: "stretch",
                                boxSizing: "border-box",
                            }}
                        >
                            {/* Encabezado */}
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 8,
                                    marginBottom: section.items.length > 0 ? 12 : 8,
                                    minHeight: 20,
                                }}
                            >
                                {section.icon}

                                <span
                                    style={{
                                        fontWeight: 700,
                                        fontSize: 14,
                                        color: "var(--text)",
                                    }}
                                >
                                    {section.title}
                                </span>

                                <span
                                    style={{
                                        marginLeft: "auto",
                                        fontSize: 12,
                                        color: "var(--text-muted)",
                                    }}
                                >
                                    {section.items.length}
                                </span>
                            </div>

                            {/* Estado vacío */}
                            {section.items.length === 0 ? (
                                <div
                                    style={{
                                        color: "var(--text-muted)",
                                        fontSize: 13,
                                        padding: "8px 0",
                                        lineHeight: 1.5,
                                    }}
                                >
                                    {section.empty}
                                </div>
                            ) : (
                                /* Resultados */
                                <div
                                    style={{
                                        width: "100%",
                                        overflowX: "auto",
                                    }}
                                >
                                    <table
                                        style={{
                                            width: "100%",
                                            fontSize: 13,
                                            borderCollapse: "collapse",
                                        }}
                                    >
                                        <tbody>
                                            {section.items.map((item) => {
                                                const record =
                                                    item as unknown as DataRecord;

                                                const fields =
                                                    getDisplayFields(item);

                                                const primaryName =
                                                    getPrimaryName(
                                                        item,
                                                        section.title
                                                    );

                                                return (
                                                    <tr
                                                        key={`${section.title}-${item.id}`}
                                                        style={{
                                                            borderBottom:
                                                                "1px solid var(--border-light)",
                                                        }}
                                                    >
                                                        {/* Nombre principal */}
                                                        <td
                                                            style={{
                                                                padding: "12px",
                                                                minWidth: 180,
                                                                verticalAlign:
                                                                    "top",
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    fontWeight: 600,
                                                                    color: "var(--text)",
                                                                    fontSize: 13,
                                                                }}
                                                            >
                                                                {primaryName}
                                                            </div>

                                                            {section.title ===
                                                                "Citas médicas" && (
                                                                    <div
                                                                        style={{
                                                                            fontSize: 11,
                                                                            color: "var(--text-muted)",
                                                                            marginTop: 4,
                                                                        }}
                                                                    >
                                                                        ID de cita:{" "}
                                                                        {String(
                                                                            record.id ??
                                                                            "—"
                                                                        )}
                                                                    </div>
                                                                )}
                                                        </td>

                                                        {/* Todos los datos */}
                                                        <td
                                                            style={{
                                                                padding: "12px",
                                                                verticalAlign:
                                                                    "top",
                                                                width: "100%",
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    display: "grid",
                                                                    gridTemplateColumns:
                                                                        "repeat(auto-fit, minmax(180px, 1fr))",
                                                                    gap: "8px 20px",
                                                                    width: "100%",
                                                                }}
                                                            >
                                                                {fields.map(
                                                                    ([key, value]) => (
                                                                        <div
                                                                            key={key}
                                                                            style={{
                                                                                minWidth: 0,
                                                                                fontSize: 12,
                                                                                lineHeight: 1.5,
                                                                            }}
                                                                        >
                                                                            <span
                                                                                style={{
                                                                                    color: "var(--text-muted)",
                                                                                    fontWeight: 500,
                                                                                }}
                                                                            >
                                                                                {formatLabel(
                                                                                    key
                                                                                )}
                                                                            </span>

                                                                            <div
                                                                                style={{
                                                                                    color: "var(--text)",
                                                                                    overflowWrap:
                                                                                        "anywhere",
                                                                                }}
                                                                            >
                                                                                {formatValue(
                                                                                    value
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Estado inicial */}
            {!results && !error && (
                <div
                    className="card"
                    style={{
                        textAlign: "center",
                        padding: "40px 24px",
                        width: "100%",
                        height: "auto",
                        minHeight: 0,
                        boxSizing: "border-box",
                    }}
                >
                    <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>

                    <div
                        style={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontSize: 16,
                            fontWeight: 700,
                            marginBottom: 6,
                        }}
                    >
                        Escriba un término y presione Buscar
                    </div>

                    <div
                        style={{
                            fontSize: 13,
                            color: "var(--text-muted)",
                            maxWidth: 600,
                            margin: "0 auto",
                        }}
                    >
                        Puede buscar pacientes por nombre o CURP, citas por ID,
                        médico o estado, y usuarios por nombre o usuario.
                    </div>
                </div>
            )}
        </div>
    );
};