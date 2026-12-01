import { useState, useEffect } from "react";
import { Group, Pagination, Select, Text } from "@mantine/core";
import {
    IcSearch,
    IcPlus,
    IcEdit,
    IcTrash,
    IcUsers,
    IcLockOpen,
    IcUserX,
} from "../../../components/Icons";
import { useUsersStore } from "../store/users";
import { User } from "../types/users";
import { formatDate } from "@/utils";

export const Users = () => {
    const fetchUsers = useUsersStore((state) => state.fetchUsers);
    const users = useUsersStore((state) => state.users);
    const total = useUsersStore((state) => state.total);
    const totalPages = useUsersStore((state) => state.totalPages);
    const page = useUsersStore((state) => state.page);
    const limit = useUsersStore((state) => state.limit);
    const setPage = useUsersStore((state) => state.setPage);
    const setLimit = useUsersStore((state) => state.setLimit);
    const setFilters = useUsersStore((state) => state.setFilters);
    const filters = useUsersStore((state) => state.filters);

    const roles = useUsersStore((state) => state.roles);
    const departments = useUsersStore((state) => state.departments);

    const fetchRoles = useUsersStore((state) => state.fetchRoles);
    const fetchDepartments = useUsersStore((state) => state.fetchDepartments);

    const createUser = useUsersStore((state) => state.createUser);
    const updateUser = useUsersStore((state) => state.updateUser);
    const deactivateUser = useUsersStore((state) => state.deactivateUser);
    const deleteUser = useUsersStore((state) => state.deleteUser);

    const isLoading = useUsersStore((state) => state.isLoading);
    const isSubmitting = useUsersStore((state) => state.isSubmitting);
    const error = useUsersStore((state) => state.error);

    // Modales
    const [openModal, setOpenModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [deactivateId, setDeactivateId] = useState<string | null>(null);

    // Formulario
    const [formName, setFormName] = useState("");
    const [formUsername, setFormUsername] = useState("");
    const [formEmail, setFormEmail] = useState("");
    const [formPassword, setFormPassword] = useState("");
    const [formRoleIds, setFormRoleIds] = useState<string[]>([]);
    const [formDepartmentId, setFormDepartmentId] = useState("");
    const [formIsActive, setFormIsActive] = useState(true);

    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    const isEditing = editingUser !== null;

    useEffect(() => {
        fetchUsers();
        fetchRoles();
        fetchDepartments();
    }, [fetchUsers, fetchRoles, fetchDepartments]);

    // ─────────────────────────────────────────────
    // Reset del formulario
    // ─────────────────────────────────────────────

    const resetForm = () => {
        setEditingUser(null);
        setFormName("");
        setFormUsername("");
        setFormEmail("");
        setFormPassword("");
        setFormRoleIds([]);
        setFormDepartmentId("");
        setFormIsActive(true);
        setFormErrors({});
    };

    const closeModal = () => {
        setOpenModal(false);
        resetForm();
    };

    // ─────────────────────────────────────────────
    // Abrir modal para crear
    // ─────────────────────────────────────────────

    const openCreateModal = () => {
        resetForm();
        setOpenModal(true);
    };

    // ─────────────────────────────────────────────
    // Abrir modal para editar
    // ─────────────────────────────────────────────

    const openEditModal = (user: User) => {
        resetForm();

        setEditingUser(user);

        setFormName(user.name ?? "");
        setFormUsername(user.username ?? "");
        setFormEmail(user.email ?? "");

        // Obtener IDs de los roles, no sus nombres
        setFormRoleIds(user.roles?.map((role) => role.id) ?? []);

        // Departamento
        const userWithDepartment = user as User & {
            department?: { id: string } | null;
            departmentId?: string | null;
        };

        setFormDepartmentId(
            userWithDepartment.department?.id ??
            userWithDepartment.departmentId ??
            ""
        );

        setFormIsActive(user.isActive);
        setFormPassword("");

        setFormErrors({});
        setOpenModal(true);
    };

    // ─────────────────────────────────────────────
    // Validación
    // ─────────────────────────────────────────────

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const validateUser = (): boolean => {
        const next: Record<string, string> = {};
        let valid = true;

        if (!formName.trim()) {
            next.name = "El nombre completo es obligatorio";
            valid = false;
        }

        if (!formUsername.trim()) {
            next.username = "El usuario es obligatorio";
            valid = false;
        }

        if (formEmail && !emailRegex.test(formEmail.trim())) {
            next.email = "Ingrese un correo electrónico válido";
            valid = false;
        }

        // Contraseña obligatoria al crear, opcional al editar
        if (!isEditing && !formPassword) {
            next.password = "La contraseña es obligatoria";
            valid = false;
        } else if (formPassword && formPassword.length < 6) {
            next.password = "La contraseña debe tener al menos 6 caracteres";
            valid = false;
        }

        if (formRoleIds.length === 0) {
            next.roles = "Seleccione al menos un rol";
            valid = false;
        }

        setFormErrors(next);
        return valid;
    };

    // ─────────────────────────────────────────────
    // Guardar: creación o actualización
    // ─────────────────────────────────────────────

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateUser()) return;

        const payload = {
            name: formName.trim(),
            username: formUsername.trim(),
            email: formEmail.trim() || undefined,
            roleIds: formRoleIds,
            ...(formDepartmentId
                ? { departmentId: formDepartmentId }
                : { departmentId: null }),
            isActive: formIsActive,
        };

        let success: any = false;

        if (isEditing && editingUser) {
            // Editar usuario
            success = await updateUser(editingUser.id, {
                ...payload,
                // Solo enviar password si se escribió una nueva
                ...(formPassword ? { password: formPassword } : {}),
            });
        } else {
            // Crear usuario
            success = await createUser({
                ...payload,
                password: formPassword,
            });
        }

        if (success) {
            closeModal();
        }
    };

    // ─────────────────────────────────────────────
    // Selección de roles
    // ─────────────────────────────────────────────

    const toggleRole = (roleId: string) => {
        setFormRoleIds((prev) =>
            prev.includes(roleId)
                ? prev.filter((id) => id !== roleId)
                : [...prev, roleId]
        );

        setFormErrors((prev) => ({
            ...prev,
            roles: "",
        }));
    };

    // ─────────────────────────────────────────────
    // Filtros
    // ─────────────────────────────────────────────

    const estadoOptions = [
        { value: "", label: "Todos" },
        { value: "true", label: "Activo" },
        { value: "false", label: "Inactivo" },
    ];

    return (
        <div>
            {/* Encabezado */}
            <div className="section-header">
                <div>
                    <h1 className="page-title">Usuarios</h1>
                    <p className="page-subtitle">
                        {total} usuarios registrados en el sistema
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={openCreateModal}
                >
                    <IcPlus />
                    Nuevo usuario
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {/* Tabla de usuarios */}
            <div className="card">
                {/* Filtros */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        marginBottom: 16,
                        flexWrap: "wrap",
                    }}
                >
                    <div className="search-bar">
                        <IcSearch />
                        <input
                            className="search-input"
                            placeholder="Buscar por nombre, usuario o correo..."
                            value={filters.search ?? ""}
                            onChange={(e) =>
                                setFilters({ search: e.currentTarget.value })
                            }
                        />
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <select
                            className="form-select"
                            style={{ width: 170 }}
                            value={filters.role ?? ""}
                            onChange={(e) =>
                                setFilters({
                                    role: e.currentTarget.value || undefined,
                                })
                            }
                        >
                            <option value="">Rol</option>
                            {roles.map((r) => (
                                <option key={r.id} value={r.name}>
                                    {r.name}
                                </option>
                            ))}
                        </select>

                        <select
                            className="form-select"
                            style={{ width: 130 }}
                            value={
                                filters.isActive === undefined
                                    ? ""
                                    : String(filters.isActive)
                            }
                            onChange={(e) => {
                                const value = e.currentTarget.value;

                                setFilters({
                                    isActive:
                                        value === ""
                                            ? undefined
                                            : value === "true",
                                });
                            }}
                        >
                            {estadoOptions.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div
                        style={{
                            marginLeft: "auto",
                            fontSize: 12.5,
                            color: "var(--text-muted)",
                        }}
                    >
                        {users.length} resultado{users.length !== 1 ? "s" : ""}
                    </div>
                </div>

                {/* Tabla */}
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre completo</th>
                                <th>Usuario</th>
                                <th>Rol</th>
                                <th>Estado</th>
                                <th>F. Creación</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id}>
                                    <td>
                                        <span
                                            className="mono"
                                            style={{
                                                color: "var(--primary)",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {u.id}
                                        </span>
                                    </td>

                                    <td style={{ fontWeight: 500 }}>
                                        {u.name}
                                    </td>

                                    <td>
                                        <span
                                            className="mono"
                                            style={{
                                                fontSize: 11.5,
                                                color: "var(--text-muted)",
                                            }}
                                        >
                                            {u.username}
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            style={{
                                                display: "inline-block",
                                                padding: "3px 8px",
                                                borderRadius: 4,
                                                fontSize: 11,
                                                fontWeight: 600,
                                                background: u.roles.some(
                                                    (r) =>
                                                        r.name ===
                                                        "Administrador"
                                                )
                                                    ? "var(--primary)"
                                                    : "#6d28d9",
                                                color: "#fff",
                                            }}
                                        >
                                            {u.roles
                                                .map((r) => r.name)
                                                .join(", ") || "Sin rol"}
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            className={`badge ${u.isActive
                                                    ? "badge-success"
                                                    : "badge-muted"
                                                }`}
                                        >
                                            {u.isActive
                                                ? "Activo"
                                                : "Inactivo"}
                                        </span>
                                    </td>

                                    <td
                                        style={{
                                            color: "var(--text-muted)",
                                            fontSize: 12.5,
                                        }}
                                    >
                                        {formatDate(u.createdAt)}
                                    </td>

                                    <td>
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: 4,
                                            }}
                                        >
                                            <button
                                                className="btn-icon"
                                                title="Ver"
                                            >
                                                <IcUsers />
                                            </button>

                                            {/* EDITAR */}
                                            <button
                                                className="btn-icon"
                                                title="Editar usuario"
                                                onClick={() =>
                                                    openEditModal(u)
                                                }
                                            >
                                                <IcEdit />
                                            </button>

                                            {/* Activar / desactivar */}
                                            {u.isActive ? (
                                                <button
                                                    className="btn-icon"
                                                    title="Desactivar"
                                                    style={{
                                                        color: "var(--warning)",
                                                    }}
                                                    onClick={() =>
                                                        setDeactivateId(u.id)
                                                    }
                                                >
                                                    <IcLockOpen />
                                                </button>
                                            ) : (
                                                <button
                                                    className="btn-icon"
                                                    title="Activar"
                                                    style={{
                                                        color: "var(--success)",
                                                    }}
                                                    onClick={() => {
                                                        deactivateUser(u.id);
                                                    }}
                                                >
                                                    <IcLockOpen />
                                                </button>
                                            )}

                                            {/* Eliminar */}
                                            <button
                                                className="btn-icon"
                                                title="Eliminar"
                                                style={{
                                                    color: "var(--danger)",
                                                }}
                                                onClick={() =>
                                                    setDeleteId(u.id)
                                                }
                                            >
                                                <IcTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {/* Sin resultados */}
                            {users.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        style={{
                                            textAlign: "center",
                                            color: "var(--text-muted)",
                                            padding: 32,
                                        }}
                                    >
                                        No se encontraron usuarios con esos
                                        criterios.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginación */}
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
                        Mostrando {users.length} de {total} usuarios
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

            {/* ─────────────────────────────────────── */}
            {/* Modal crear / editar usuario           */}
            {/* ─────────────────────────────────────── */}

            {openModal && (
                <div
                    className="modal-overlay"
                    onClick={closeModal}
                >
                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div
                            style={{
                                fontSize: 18,
                                fontWeight: 700,
                                marginBottom: 20,
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                            }}
                        >
                            {isEditing
                                ? "Editar usuario"
                                : "Registrar usuario"}
                        </div>

                        <form onSubmit={handleSave}>
                            {/* Nombre y username */}
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: 16,
                                    marginBottom: 16,
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 6,
                                    }}
                                >
                                    <label className="form-label">
                                        Nombre completo
                                    </label>

                                    <input
                                        className={`form-input${formErrors.name
                                                ? " field-error-input"
                                                : ""
                                            }`}
                                        value={formName}
                                        onChange={(e) => {
                                            setFormName(
                                                e.currentTarget.value
                                            );
                                            setFormErrors((prev) => ({
                                                ...prev,
                                                name: "",
                                            }));
                                        }}
                                        required
                                    />

                                    {formErrors.name && (
                                        <span className="field-error">
                                            {formErrors.name}
                                        </span>
                                    )}
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 6,
                                    }}
                                >
                                    <label className="form-label">
                                        Usuario (username)
                                    </label>

                                    <input
                                        className={`form-input${formErrors.username
                                                ? " field-error-input"
                                                : ""
                                            }`}
                                        value={formUsername}
                                        onChange={(e) => {
                                            setFormUsername(
                                                e.currentTarget.value
                                            );
                                            setFormErrors((prev) => ({
                                                ...prev,
                                                username: "",
                                            }));
                                        }}
                                        required
                                    />

                                    {formErrors.username && (
                                        <span className="field-error">
                                            {formErrors.username}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Correo */}
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 6,
                                    marginBottom: 16,
                                }}
                            >
                                <label className="form-label">
                                    Correo electrónico
                                </label>

                                <input
                                    className={`form-input${formErrors.email
                                            ? " field-error-input"
                                            : ""
                                        }`}
                                    type="email"
                                    value={formEmail}
                                    onChange={(e) => {
                                        setFormEmail(
                                            e.currentTarget.value
                                        );
                                        setFormErrors((prev) => ({
                                            ...prev,
                                            email: "",
                                        }));
                                    }}
                                />

                                {formErrors.email && (
                                    <span className="field-error">
                                        {formErrors.email}
                                    </span>
                                )}
                            </div>

                            {/* Contraseña y departamento */}
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: 16,
                                    marginBottom: 16,
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 6,
                                    }}
                                >
                                    <label className="form-label">
                                        {isEditing
                                            ? "Nueva contraseña (opcional)"
                                            : "Contraseña"}
                                    </label>

                                    <input
                                        className={`form-input${formErrors.password
                                                ? " field-error-input"
                                                : ""
                                            }`}
                                        type="password"
                                        value={formPassword}
                                        placeholder={
                                            isEditing
                                                ? "Dejar vacío para conservar"
                                                : ""
                                        }
                                        onChange={(e) => {
                                            setFormPassword(
                                                e.currentTarget.value
                                            );
                                            setFormErrors((prev) => ({
                                                ...prev,
                                                password: "",
                                            }));
                                        }}
                                        required={!isEditing}
                                    />

                                    {formErrors.password && (
                                        <span className="field-error">
                                            {formErrors.password}
                                        </span>
                                    )}
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 6,
                                    }}
                                >
                                    <label className="form-label">
                                        Departamento
                                    </label>

                                    <select
                                        className="form-input"
                                        value={formDepartmentId}
                                        onChange={(e) =>
                                            setFormDepartmentId(
                                                e.currentTarget.value
                                            )
                                        }
                                    >
                                        <option value="">
                                            Sin departamento
                                        </option>

                                        {departments.map((d) => (
                                            <option
                                                key={d.id}
                                                value={d.id}
                                            >
                                                {d.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Roles */}
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 6,
                                    marginBottom: 20,
                                }}
                            >
                                <label className="form-label">
                                    Roles y permisos
                                </label>

                                <div
                                    style={{
                                        display: "flex",
                                        flexWrap: "wrap",
                                        gap: 8,
                                        border: "1.5px solid var(--border)",
                                        borderRadius: 7,
                                        padding: 10,
                                    }}
                                >
                                    {roles.map((r) => (
                                        <label
                                            key={r.id}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 6,
                                                cursor: "pointer",
                                                fontSize: 13,
                                            }}
                                        >
                                            <input
                                                type="checkbox"
                                                className="perm-checkbox"
                                                checked={formRoleIds.includes(
                                                    r.id
                                                )}
                                                onChange={() =>
                                                    toggleRole(r.id)
                                                }
                                            />

                                            {r.name}
                                        </label>
                                    ))}
                                </div>

                                {formErrors.roles && (
                                    <span
                                        className="field-error"
                                        style={{
                                            display: "block",
                                            marginTop: 8,
                                        }}
                                    >
                                        {formErrors.roles}
                                    </span>
                                )}

                                {/* Estado */}
                                <label
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 6,
                                        cursor: "pointer",
                                        fontSize: 13,
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={formIsActive}
                                        onChange={(e) =>
                                            setFormIsActive(
                                                e.currentTarget.checked
                                            )
                                        }
                                    />

                                    Usuario activo
                                </label>
                            </div>

                            {/* Botones */}
                            <div
                                style={{
                                    display: "flex",
                                    gap: 10,
                                    justifyContent: "flex-end",
                                }}
                            >
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={closeModal}
                                    disabled={isSubmitting}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting
                                        ? "Guardando..."
                                        : isEditing
                                            ? "Guardar cambios"
                                            : "Crear usuario"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ─────────────────────────────────────── */}
            {/* Confirmación activar / desactivar       */}
            {/* ─────────────────────────────────────── */}

            {deactivateId && (
                <div
                    className="modal-overlay"
                    onClick={() => setDeactivateId(null)}
                >
                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: 440 }}
                    >
                        <div
                            style={{
                                textAlign: "center",
                                marginBottom: 20,
                            }}
                        >
                            <h3
                                style={{
                                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                                    fontSize: 17,
                                    fontWeight: 700,
                                    marginBottom: 8,
                                }}
                            >
                                Cambiar estado de usuario
                            </h3>

                            <p
                                style={{
                                    color: "var(--text-secondary)",
                                    fontSize: 13.5,
                                }}
                            >
                                ¿Confirma la acción sobre el usuario seleccionado?
                            </p>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                gap: 10,
                                justifyContent: "center",
                            }}
                        >
                            <button
                                className="btn btn-outline"
                                onClick={() => setDeactivateId(null)}
                            >
                                Cancelar
                            </button>

                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    deactivateUser(deactivateId);
                                    setDeactivateId(null);
                                }}
                            >
                                Aceptar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ─────────────────────────────────────── */}
            {/* Confirmación eliminar                  */}
            {/* ─────────────────────────────────────── */}

            {deleteId && (
                <div
                    className="modal-overlay"
                    onClick={() => setDeleteId(null)}
                >
                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: 440 }}
                    >
                        <div
                            style={{
                                textAlign: "center",
                                marginBottom: 20,
                            }}
                        >
                            <div
                                style={{
                                    width: 56,
                                    height: 56,
                                    borderRadius: "50%",
                                    background: "var(--danger-light)",
                                    margin: "0 auto 14px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <IcUserX
                                    size={22}
                                    style={{ color: "var(--danger)" }}
                                />
                            </div>

                            <h3
                                style={{
                                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                                    fontSize: 17,
                                    fontWeight: 700,
                                    marginBottom: 8,
                                }}
                            >
                                Eliminar usuario
                            </h3>

                            <p
                                style={{
                                    color: "var(--text-secondary)",
                                    fontSize: 13.5,
                                }}
                            >
                                ¿Está seguro que desea eliminar este usuario?
                                Esta acción no puede deshacerse.
                            </p>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                gap: 10,
                                justifyContent: "center",
                            }}
                        >
                            <button
                                className="btn btn-outline"
                                onClick={() => setDeleteId(null)}
                            >
                                Cancelar
                            </button>

                            <button
                                className="btn btn-danger"
                                onClick={() => {
                                    deleteUser(deleteId);
                                    setDeleteId(null);
                                }}
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};