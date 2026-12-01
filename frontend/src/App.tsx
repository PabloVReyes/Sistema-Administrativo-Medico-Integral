import { useState, useEffect } from "react";
import Sidebar, { type Page } from "./components/Sidebar";
import Header from "./components/Header";
import { Login, Patients, PatientForm, Backups } from "./features";
import Dashboard from "./pages/Dashboard";
import ClinicalRecord from "./pages/ClinicalRecord";
import Appointments from "./pages/Appointments";
import Staff from "./pages/Staff";
import { Users } from "./features/users";
import Roles from "./pages/Roles";
import Pharmacy from "./pages/Pharmacy";
import { Reports } from "./features/reports";
import Audit from "./features/audit-log/page/Audit";
import Settings from "./pages/Settings";
import { ClinicalRecords } from "./features/clinical-records";
import { Search } from "./features/search";
import { useAuth } from "./features/auth/store/auth";

const pageTitles: Record<string, string> = {
    dashboard: "Panel principal",
    pacientes: "Pacientes",
    expedientes: "Expedientes clínicos",
    busqueda: "Búsqueda rápida",
    citas: "Citas médicas",
    personal: "Personal",
    usuarios: "Usuarios",
    roles: "Roles y permisos",
    farmacia: "Farmacia e inventario",
    reportes: "Reportes",
    auditoria: "Auditoría",
    respaldos: "Respaldos",
    configuracion: "Configuración",
    "pacientes/nuevo": "Registrar paciente",
    "pacientes/expediente": "Expediente clínico",
};

const breadcrumbs: Record<string, string[]> = {
    pacientes: ["Pacientes"],
    expedientes: ["Expedientes clínicos"],
    busqueda: ["Búsqueda rápida"],
    citas: ["Citas médicas"],
    personal: ["Personal"],
    usuarios: ["Usuarios"],
    roles: ["Roles y permisos"],
    farmacia: ["Farmacia e inventario"],
    reportes: ["Reportes"],
    auditoria: ["Auditoría"],
    respaldos: ["Respaldos"],
    configuracion: ["Configuración"],
    "pacientes/nuevo": ["Pacientes", "Nuevo paciente"],
    "pacientes/expediente": ["Pacientes", "Expediente clínico"],
};

interface User {
    id: string;
    username: string;
    name: string;
    role: string;
    area?: string;
    page: Page;
}

const usePageState = () => {
    const [currentPage, setCurrentPage] = useState<Page>("dashboard");
    const [subPage, setSubPage] = useState<string | null>(null);

    const effectivePage = subPage || currentPage;

    const navigate = (page: Page) => {
        setCurrentPage(page);
        setSubPage(null);
        window.scrollTo(0, 0);
    };

    const onNewPatient = () => setSubPage("pacientes/nuevo");
    const onNewUser = () => alert("Funcionalidad de creación de usuarios pronto disponible");
    const onViewRecord = () => setSubPage("pacientes/expediente");

    return {
        currentPage,
        setCurrentPage,
        subPage,
        setSubPage,
        effectivePage,
        navigate,
        onNewPatient,
        onViewRecord,
    };
};

export default function App() {
    const { user, token, isLoading, login, logout } = useAuth();

    const page = usePageState();
    const { currentPage, setCurrentPage, subPage, setSubPage, effectivePage, onNewPatient, onViewRecord } = page;

    const pageTitles: Record<string, string> = {
        dashboard: "Panel principal",
        pacientes: "Pacientes",
        expedientes: "Expedientes clínicos",
        busqueda: "Búsqueda rápida",
        citas: "Citas médicas",
        personal: "Personal",
        usuarios: "Usuarios",
        roles: "Roles y permisos",
        farmacia: "Farmacia e inventario",
        reportes: "Reportes",
        auditoria: "Auditoría",
        respaldos: "Respaldos",
        configuracion: "Configuración",
        "pacientes/nuevo": "Registrar paciente",
        "pacientes/expediente": "Expediente clínico",
    };

    const navigate = (page: Page) => {
        setCurrentPage(page);
        setSubPage(null);
        window.scrollTo(0, 0);
    };

    // // Verificar si el usuario tiene permiso para la página actual
    // const hasPermission = (requiredRoles: string[]) => {
    //     if (!user) return false;
    //     return requiredRoles.includes(user.role);
    // };

    // if (isLoading) {
    //   return <div>Cargando...</div>;
    // }

    if (!user) {
        return <Login />;
    }

    const onNewUser = () => {
        console.log("Hola")
    };

    // Control de acceso a cada página según los permisos del usuario autenticado
    const pagePermissions: Record<string, string[]> = {
        pacientes: ["patients.read"],
        expedientes: ["records.read"],
        "pacientes/expediente": ["records.read"],
        busqueda: ["search.read"],
        citas: ["appointments.read"],
        usuarios: ["users.read"],
        roles: ["roles.read"],
        farmacia: ["patients.read"],
        reportes: ["reports.read"],
        auditoria: ["audit.read"],
        respaldos: ["backups.read"],
        configuracion: ["configurations.read"],
    };

    const hasPagePermission = (page: string) => {
        const required = pagePermissions[page];
        if (!required || required.length === 0) return true;
        if (!user) return false;
        return required.every((permission) => user.permissions?.includes(permission));
    };

    const AccessDenied = () => (
        <div className="card" style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>🔒</div>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 17, fontWeight: 800, marginBottom: 8 }}>
                Sin permisos para acceder a esta página
            </div>
            <div style={{ fontSize: 13.5, color: "var(--text-muted)", maxWidth: 320, margin: "0 auto" }}>
                Su usuario no cuenta con el permiso requerido para esta sección. Solicite acceso al administrador del sistema.
            </div>
        </div>
    );

    const renderPage = () => {
        const page = effectivePage;

        if (!hasPagePermission(page)) {
            return <AccessDenied />;
        }

        switch (page) {
            case "dashboard":
                return <Dashboard />;
            case "pacientes":
                return (
                    <Patients
                        onNewPatient={onNewPatient}
                        onViewRecord={onViewRecord}
                    />
                );
            case "pacientes/nuevo":
                return (
                    <PatientForm
                        onSave={() => setSubPage(null)}
                        onCancel={() => setSubPage(null)}
                    />
                );
            case "pacientes/expediente":
                return <ClinicalRecords />;
            case "expedientes":
                return <ClinicalRecords />;
            case "citas":
                return <Appointments />;
            case "personal":
                return <Staff />;
            case "usuarios":
                return <Users />;
            case "roles":
                return <Roles onNewPatient={onNewPatient} onViewRecord={onViewRecord} />;
            case "farmacia":
                return <Pharmacy />;
            case "reportes":
                return <Reports />;
            case "busqueda":
                return <Search />;
            case "auditoria":
                return <Audit />;
            case "respaldos":
                return <Backups />;
            case "configuracion":
                return <Settings />;
            default:
                return <Dashboard />;
        }
    };

    return (
        <div style={{ display: "flex", minHeight: "100vh" }}>
            <Sidebar current={currentPage} onNavigate={navigate} />
            <div className="main-content">
                <Header
                    user={user}
                    pageTitle={pageTitles[effectivePage] || ""}
                    breadcrumb={breadcrumbs[effectivePage]}
                    onLogout={logout}
                    onNavigate={navigate}
                />
                <div className="page-content">
                    {renderPage()}
                </div>
            </div>
        </div>
    );
}