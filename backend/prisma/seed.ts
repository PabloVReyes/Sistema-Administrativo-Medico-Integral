
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import readline from "node:readline";
import { randomBytes } from "node:crypto";
import { adapter } from "../src/config";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient({ adapter });

// ============================================================
// TERMINAL
// ============================================================

const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

function askQuestion(question: string): Promise<string> {
    return new Promise((resolve) => {
        terminal.question(question, (answer) => {
            resolve(answer.trim());
        });
    });
}

// ============================================================
// PASSWORD GENERATOR
// ============================================================

function generatePassword(length = 24): string {
    return randomBytes(length)
        .toString("base64url")
        .slice(0, length);
}

// ============================================================
// ADMIN PASSWORD
// ============================================================

async function requestAdminPassword(): Promise<string> {
    while (true) {
        const password = await askQuestion(
            "Administrator password: ",
        );

        if (password.length < 12) {
            console.log(
                "\n❌ The password must contain at least 12 characters.\n",
            );
            continue;
        }

        const confirmation = await askQuestion(
            "Confirm administrator password: ",
        );

        if (password !== confirmation) {
            console.log("\n❌ Passwords do not match.\n");
            continue;
        }

        return password;
    }
}

// ============================================================
// PERMISSIONS
// ============================================================

const permissions = [
    // Patients
    {
        name: "patients.read",
        action: "read",
        resource: "patients",
        description: "Consultar pacientes",
    },
    {
        name: "patients.create",
        action: "create",
        resource: "patients",
        description: "Registrar pacientes",
    },
    {
        name: "patients.update",
        action: "update",
        resource: "patients",
        description: "Actualizar pacientes",
    },
    {
        name: "patients.delete",
        action: "delete",
        resource: "patients",
        description: "Eliminar pacientes",
    },

    // Clinical records
    {
        name: "records.read",
        action: "read",
        resource: "records",
        description: "Consultar expedientes clínicos",
    },
    {
        name: "records.create",
        action: "create",
        resource: "records",
        description: "Crear expedientes clínicos",
    },
    {
        name: "records.update",
        action: "update",
        resource: "records",
        description: "Actualizar expedientes clínicos",
    },

    // Appointments
    {
        name: "appointments.read",
        action: "read",
        resource: "appointments",
        description: "Consultar citas",
    },
    {
        name: "appointments.create",
        action: "create",
        resource: "appointments",
        description: "Crear citas",
    },
    {
        name: "appointments.update",
        action: "update",
        resource: "appointments",
        description: "Actualizar citas",
    },
    {
        name: "appointments.delete",
        action: "delete",
        resource: "appointments",
        description: "Eliminar citas",
    },

    // Users
    {
        name: "users.read",
        action: "read",
        resource: "users",
        description: "Consultar usuarios",
    },
    {
        name: "users.create",
        action: "create",
        resource: "users",
        description: "Crear usuarios",
    },
    {
        name: "users.update",
        action: "update",
        resource: "users",
        description: "Actualizar usuarios",
    },
    {
        name: "users.disable",
        action: "disable",
        resource: "users",
        description: "Desactivar usuarios",
    },

    // Roles
    {
        name: "roles.read",
        action: "read",
        resource: "roles",
        description: "Consultar roles",
    },
    {
        name: "roles.manage",
        action: "manage",
        resource: "roles",
        description: "Administrar roles y permisos",
    },

    // Reports
    {
        name: "reports.read",
        action: "read",
        resource: "reports",
        description: "Consultar reportes",
    },
    {
        name: "reports.export",
        action: "export",
        resource: "reports",
        description: "Exportar reportes",
    },

    // Audit
    {
        name: "audit.read",
        action: "read",
        resource: "audit",
        description: "Consultar registros de auditoría",
    },

    // Configurations
    {
        name: "configurations.read",
        action: "read",
        resource: "configurations",
        description: "Consultar configuraciones del sistema",
    },

    // Quick search
    {
        name: "search.read",
        action: "read",
        resource: "search",
        description: "Realizar búsquedas rápidas en el sistema",
    },

    // Backups
    {
        name: "backups.read",
        action: "read",
        resource: "backups",
        description: "Consultar historial y configuración de respaldos",
    },
    {
        name: "backups.create",
        action: "create",
        resource: "backups",
        description: "Crear respaldos de la base de datos",
    },
    {
        name: "backups.restore",
        action: "restore",
        resource: "backups",
        description: "Restaurar respaldos de la base de datos",
    },

    // Roles
    {
        name: "roles.read",
        action: "read",
        resource: "roles",
        description: "Leer todos los roles disponibles",
    },
] as const;

// ============================================================
// ROLES
// ============================================================

const roles = [
    {
        name: "Administrador",
        description:
            "Acceso completo a todos los módulos y funcionalidades del sistema",
        permissions: permissions.map((permission) => permission.name),
    },
    {
        name: "Médico",
        description:
            "Gestión de pacientes, expedientes clínicos y citas médicas",
        permissions: [
            "patients.read",
            "patients.create",
            "records.read",
            "records.create",
            "appointments.read",
            "appointments.create",
            "appointments.update",
            "users.read",
            "search.read",
        ],
    },
    {
        name: "Enfermería",
        description: "Atención de pacientes y gestión básica de citas",
        permissions: [
            "patients.read",
            "patients.create",
            "appointments.read",
            "appointments.create",
            "search.read",
        ],
    },
    {
        name: "Recepción",
        description: "Registro de pacientes y programación de citas",
        permissions: [
            "patients.reaa",
            "appointments.create",
            "search.read",
        ],
    },
    {
        name: "Dirección",
        description: "Acceso a reportes y configuraciones institucionales",
        permissions: [
            "reports.read",
            "reports.export",
            "configurations.read",
            "audit.read",
            "backups.read",
        ],
    },
    {
        name: "Farmacia",
        description: "Consulta de pacientes y expedientes clínicos",
        permissions: [
            "patients.read",
            "records.read",
        ],
    },
    {
        name: "Auditor",
        description: "Consulta de registros de auditoría del sistema",
        permissions: [
            "audit.read",
        ],
    },
] as const;

// ============================================================
// TEST USERS
// ============================================================

const testUsers = [
    {
        name: "Usuario Médico",
        username: "medico",
        role: "Médico",
    },
    {
        name: "Usuario Enfermería",
        username: "enfermeria",
        role: "Enfermería",
    },
    {
        name: "Usuario Recepción",
        username: "recepcion",
        role: "Recepción",
    },
    {
        name: "Usuario Dirección",
        username: "direccion",
        role: "Dirección",
    },
    {
        name: "Usuario Farmacia",
        username: "farmacia",
        role: "Farmacia",
    },
    {
        name: "Usuario Auditor",
        username: "auditor",
        role: "Auditor",
    },
] as const;

// ============================================================
// SEED TEST USERS
// ============================================================

async function seedTestUsers() {
    console.log("\n👥 Creating test users...\n");

    for (const testUser of testUsers) {
        const role = await prisma.role.findUnique({
            where: {
                name: testUser.role,
            },
        });

        if (!role) {
            throw new Error(
                `Role "${testUser.role}" not found for user "${testUser.username}"`,
            );
        }

        const existingUser = await prisma.user.findUnique({
            where: {
                username: testUser.username,
            },
        });

        // --------------------------------------------------------
        // Update existing user without changing its password
        // --------------------------------------------------------

        if (existingUser) {
            await prisma.user.update({
                where: {
                    id: existingUser.id,
                },
                data: {
                    name: testUser.name,
                    isActive: true,
                    roles: {
                        set: [{ id: role.id }],
                    },
                },
            });

            console.log(
                `ℹ Existing user: ${testUser.username} (${testUser.role})`,
            );
            console.log("  Existing password preserved.\n");

            continue;
        }

        // --------------------------------------------------------
        // Create new user
        // --------------------------------------------------------

        const password = generatePassword(24);
        const passwordHash = await bcrypt.hash(password, 12);

        await prisma.user.create({
            data: {
                name: testUser.name,
                username: testUser.username,
                passwordHash,
                isActive: true,
                roles: {
                    connect: [{ id: role.id }],
                },
            },
        });

        console.log("----------------------------------------");
        console.log(`✓ User created: ${testUser.username}`);
        console.log(`  Name:     ${testUser.name}`);
        console.log(`  Role:     ${testUser.role}`);
        console.log(`  Password: ${password}`);
        console.log("----------------------------------------\n");
    }
}

// ============================================================
// PATIENTS
// ============================================================

const patients = [
    {
        nombre: "María Fernanda",
        apellidos: "López Hernández",
        curp: "TEST001LOPHMRA",
        rfc: "TEST001LOP",
        fechaNacimiento: new Date("1995-03-14"),
        sexo: "Femenino",
        telefono: "2281000001",
        email: "maria.lopez01@example.test",
        direccion: "Calle Magnolia 124",
        ciudad: "Xalapa",
        codigoPostal: "91000",
        emergenciaNombre: "Carlos López",
        emergenciaTelefono: "2281000101",
        estado: "Activo",
    },
    {
        nombre: "Juan Carlos",
        apellidos: "Ramírez Torres",
        curp: "TEST002RATMJRA",
        rfc: "TEST002RAT",
        fechaNacimiento: new Date("1988-07-22"),
        sexo: "Masculino",
        telefono: "2281000002",
        email: "juan.ramirez02@example.test",
        direccion: "Av. México 45",
        ciudad: "Xalapa",
        codigoPostal: "91100",
        emergenciaNombre: "Laura Torres",
        emergenciaTelefono: "2281000102",
        estado: "Activo",
    },
    {
        nombre: "Ana Gabriela",
        apellidos: "Martínez Pérez",
        curp: "TEST003MAPGANA",
        rfc: "TEST003MAP",
        fechaNacimiento: new Date("2001-11-09"),
        sexo: "Femenino",
        telefono: "2281000003",
        email: "ana.martinez03@example.test",
        direccion: "Privada Los Pinos 18",
        ciudad: "Xalapa",
        codigoPostal: "91020",
        emergenciaNombre: "Roberto Martínez",
        emergenciaTelefono: "2281000103",
        estado: "Activo",
    },
    {
        nombre: "José Luis",
        apellidos: "Hernández Cruz",
        curp: "TEST004HECJLS",
        rfc: "TEST004HEC",
        fechaNacimiento: new Date("1976-01-30"),
        sexo: "Masculino",
        telefono: "2281000004",
        email: "jose.hernandez04@example.test",
        direccion: "Calle Reforma 230",
        ciudad: "Coatepec",
        codigoPostal: "91500",
        emergenciaNombre: "Marta Cruz",
        emergenciaTelefono: "2281000104",
        estado: "Activo",
    },
    {
        nombre: "Daniela",
        apellidos: "García Morales",
        curp: "TEST005GAMDAN",
        rfc: "TEST005GAM",
        fechaNacimiento: new Date("1999-05-18"),
        sexo: "Femenino",
        telefono: "2281000005",
        email: "daniela.garcia05@example.test",
        direccion: "Calle Cedros 67",
        ciudad: "Xalapa",
        codigoPostal: "91030",
        emergenciaNombre: "Luis García",
        emergenciaTelefono: "2281000105",
        estado: "Activo",
    },
    {
        nombre: "Miguel Ángel",
        apellidos: "Sánchez Rivera",
        curp: "TEST006SARVMIG",
        rfc: "TEST006SAR",
        fechaNacimiento: new Date("1990-09-02"),
        sexo: "Masculino",
        telefono: "2281000006",
        email: "miguel.sanchez06@example.test",
        direccion: "Av. Las Flores 90",
        ciudad: "Banderilla",
        codigoPostal: "91300",
        emergenciaNombre: "Elena Rivera",
        emergenciaTelefono: "2281000106",
        estado: "Activo",
    },
    {
        nombre: "Sofía",
        apellidos: "Castillo Jiménez",
        curp: "TEST007CAJMSOF",
        rfc: "TEST007CAJ",
        fechaNacimiento: new Date("2003-02-25"),
        sexo: "Femenino",
        telefono: "2281000007",
        email: "sofia.castillo07@example.test",
        direccion: "Calle Olmo 15",
        ciudad: "Xalapa",
        codigoPostal: "91040",
        emergenciaNombre: "Pedro Castillo",
        emergenciaTelefono: "2281000107",
        estado: "Activo",
    },
    {
        nombre: "Ricardo",
        apellidos: "Flores Mendoza",
        curp: "TEST008FOMRICA",
        rfc: "TEST008FOM",
        fechaNacimiento: new Date("1965-12-12"),
        sexo: "Masculino",
        telefono: "2281000008",
        email: "ricardo.flores08@example.test",
        direccion: "Calle Hidalgo 300",
        ciudad: "Xalapa",
        codigoPostal: "91050",
        emergenciaNombre: "Patricia Mendoza",
        emergenciaTelefono: "2281000108",
        estado: "Activo",
    },
    {
        nombre: "Valeria",
        apellidos: "Ortiz Delgado",
        curp: "TEST009ORDGVAL",
        rfc: "TEST009ORD",
        fechaNacimiento: new Date("1997-08-16"),
        sexo: "Femenino",
        telefono: "2281000009",
        email: "valeria.ortiz09@example.test",
        direccion: "Privada Arcoíris 21",
        ciudad: "Emiliano Zapata",
        codigoPostal: "91630",
        emergenciaNombre: "Andrés Ortiz",
        emergenciaTelefono: "2281000109",
        estado: "Activo",
    },
    {
        nombre: "Francisco Javier",
        apellidos: "Díaz Romero",
        curp: "TEST010DIRJFR",
        rfc: "TEST010DIR",
        fechaNacimiento: new Date("1982-04-06"),
        sexo: "Masculino",
        telefono: "2281000010",
        email: "francisco.diaz10@example.test",
        direccion: "Av. Central 102",
        ciudad: "Xalapa",
        codigoPostal: "91060",
        emergenciaNombre: "Gabriela Romero",
        emergenciaTelefono: "2281000110",
        estado: "Activo",
    },
    {
        nombre: "Camila",
        apellidos: "Vargas León",
        curp: "TEST011VALNCA",
        rfc: "TEST011VAL",
        fechaNacimiento: new Date("2005-06-27"),
        sexo: "Femenino",
        telefono: "2281000011",
        email: "camila.vargas11@example.test",
        direccion: "Calle Luna 88",
        ciudad: "Xalapa",
        codigoPostal: "91070",
        emergenciaNombre: "Sergio Vargas",
        emergenciaTelefono: "2281000111",
        estado: "Activo",
    },
    {
        nombre: "Eduardo",
        apellidos: "Morales Silva",
        curp: "TEST012MOSVEDU",
        rfc: "TEST012MOS",
        fechaNacimiento: new Date("1972-10-19"),
        sexo: "Masculino",
        telefono: "2281000012",
        email: "eduardo.morales12@example.test",
        direccion: "Calle Encino 42",
        ciudad: "Naolinco",
        codigoPostal: "91400",
        emergenciaNombre: "Rosa Silva",
        emergenciaTelefono: "2281000112",
        estado: "Activo",
    },
    {
        nombre: "Andrea",
        apellidos: "Núñez Salazar",
        curp: "TEST013NUSAAND",
        rfc: "TEST013NUS",
        fechaNacimiento: new Date("1993-01-12"),
        sexo: "Femenino",
        telefono: "2281000013",
        email: "andrea.nunez13@example.test",
        direccion: "Av. del Bosque 150",
        ciudad: "Xalapa",
        codigoPostal: "91080",
        emergenciaNombre: "Mario Núñez",
        emergenciaTelefono: "2281000113",
        estado: "Activo",
    },
    {
        nombre: "Roberto",
        apellidos: "Cruz Aguilar",
        curp: "TEST014CUARROB",
        rfc: "TEST014CUA",
        fechaNacimiento: new Date("1985-03-29"),
        sexo: "Masculino",
        telefono: "2281000014",
        email: "roberto.cruz14@example.test",
        direccion: "Calle Allende 56",
        ciudad: "Xalapa",
        codigoPostal: "91090",
        emergenciaNombre: "Diana Aguilar",
        emergenciaTelefono: "2281000114",
        estado: "Activo",
    },
    {
        nombre: "Natalia",
        apellidos: "Reyes Contreras",
        curp: "TEST015RECNATL",
        rfc: "TEST015REC",
        fechaNacimiento: new Date("2000-12-03"),
        sexo: "Femenino",
        telefono: "2281000015",
        email: "natalia.reyes15@example.test",
        direccion: "Privada Naranjos 9",
        ciudad: "Coatepec",
        codigoPostal: "91510",
        emergenciaNombre: "Fernando Reyes",
        emergenciaTelefono: "2281000115",
        estado: "Activo",
    },
    {
        nombre: "Héctor Manuel",
        apellidos: "Pérez Domínguez",
        curp: "TEST016PEDMHEC",
        rfc: "TEST016PED",
        fechaNacimiento: new Date("1969-05-11"),
        sexo: "Masculino",
        telefono: "2281000016",
        email: "hector.perez16@example.test",
        direccion: "Calle Veracruz 17",
        ciudad: "Xalapa",
        codigoPostal: "91110",
        emergenciaNombre: "Claudia Domínguez",
        emergenciaTelefono: "2281000116",
        estado: "Activo",
    },
    {
        nombre: "Paola",
        apellidos: "Torres Medina",
        curp: "TEST017TOMPPAO",
        rfc: "TEST017TOM",
        fechaNacimiento: new Date("1998-07-31"),
        sexo: "Femenino",
        telefono: "2281000017",
        email: "paola.torres17@example.test",
        direccion: "Av. Primavera 77",
        ciudad: "Xalapa",
        codigoPostal: "91120",
        emergenciaNombre: "Jorge Torres",
        emergenciaTelefono: "2281000117",
        estado: "Activo",
    },
    {
        nombre: "Oscar",
        apellidos: "Luna Herrera",
        curp: "TEST018LUHROSC",
        rfc: "TEST018LUH",
        fechaNacimiento: new Date("1991-11-21"),
        sexo: "Masculino",
        telefono: "2281000018",
        email: "oscar.luna18@example.test",
        direccion: "Calle Jazmín 34",
        ciudad: "Banderilla",
        codigoPostal: "91310",
        emergenciaNombre: "Teresa Herrera",
        emergenciaTelefono: "2281000118",
        estado: "Activo",
    },
    {
        nombre: "Regina",
        apellidos: "Mendoza Ríos",
        curp: "TEST019MERIREG",
        rfc: "TEST019MER",
        fechaNacimiento: new Date("2002-09-15"),
        sexo: "Femenino",
        telefono: "2281000019",
        email: "regina.mendoza19@example.test",
        direccion: "Calle Palma 101",
        ciudad: "Xalapa",
        codigoPostal: "91130",
        emergenciaNombre: "Alberto Mendoza",
        emergenciaTelefono: "2281000119",
        estado: "Inactivo",
    },
    {
        nombre: "Arturo",
        apellidos: "Jiménez Soto",
        curp: "TEST020JISRART",
        rfc: "TEST020JIS",
        fechaNacimiento: new Date("1978-02-08"),
        sexo: "Masculino",
        telefono: "2281000020",
        email: "arturo.jimenez20@example.test",
        direccion: "Av. Independencia 200",
        ciudad: "Xalapa",
        codigoPostal: "91140",
        emergenciaNombre: "Mariana Soto",
        emergenciaTelefono: "2281000120",
        estado: "Activo",
    },
    {
        nombre: "Lucía",
        apellidos: "Ramírez Vega",
        curp: "TEST021RAVLUC",
        rfc: "TEST021RAV",
        fechaNacimiento: new Date("1987-06-17"),
        sexo: "Femenino",
        telefono: "2281000021",
        email: "lucia.ramirez21@example.test",
        direccion: "Calle Acacias 62",
        ciudad: "Xalapa",
        codigoPostal: "91150",
        emergenciaNombre: "David Ramírez",
        emergenciaTelefono: "2281000121",
        estado: "Activo",
    },
    {
        nombre: "Fernando",
        apellidos: "Gómez Castillo",
        curp: "TEST022GOCAFEN",
        rfc: "TEST022GOC",
        fechaNacimiento: new Date("1994-10-26"),
        sexo: "Masculino",
        telefono: "2281000022",
        email: "fernando.gomez22@example.test",
        direccion: "Privada Robles 12",
        ciudad: "Coatepec",
        codigoPostal: "91520",
        emergenciaNombre: "Silvia Castillo",
        emergenciaTelefono: "2281000122",
        estado: "Activo",
    },
    {
        nombre: "Isabella",
        apellidos: "Salinas Flores",
        curp: "TEST023SAFLISA",
        rfc: "TEST023SAF",
        fechaNacimiento: new Date("2004-04-01"),
        sexo: "Femenino",
        telefono: "2281000023",
        email: "isabella.salinas23@example.test",
        direccion: "Calle Girasol 5",
        ciudad: "Xalapa",
        codigoPostal: "91160",
        emergenciaNombre: "Miguel Salinas",
        emergenciaTelefono: "2281000123",
        estado: "Activo",
    },
    {
        nombre: "Alejandro",
        apellidos: "Acosta Benítez",
        curp: "TEST024ACBJALE",
        rfc: "TEST024ACB",
        fechaNacimiento: new Date("1960-08-23"),
        sexo: "Masculino",
        telefono: "2281000024",
        email: "alejandro.acosta24@example.test",
        direccion: "Av. del Trabajo 119",
        ciudad: "Xalapa",
        codigoPostal: "91170",
        emergenciaNombre: "Beatriz Benítez",
        emergenciaTelefono: "2281000124",
        estado: "Activo",
    },
    {
        nombre: "Mónica",
        apellidos: "Estrada Campos",
        curp: "TEST025ESCMON",
        rfc: "TEST025ESC",
        fechaNacimiento: new Date("1980-12-30"),
        sexo: "Femenino",
        telefono: "2281000025",
        email: "monica.estrada25@example.test",
        direccion: "Calle Los Laureles 40",
        ciudad: "Emiliano Zapata",
        codigoPostal: "91640",
        emergenciaNombre: "Raúl Estrada",
        emergenciaTelefono: "2281000125",
        estado: "Activo",
    },
];

// ============================================================
// MAIN
// ============================================================

async function main() {
    console.log("\n========================================");
    console.log("          SAMI DATABASE SEED");
    console.log("========================================\n");

    // ----------------------------------------------------------
    // 1. Synchronize permissions
    // ----------------------------------------------------------

    console.log("🔐 Synchronizing permissions...");

    for (const permission of permissions) {
        await prisma.permission.upsert({
            where: {
                name: permission.name,
            },
            update: {
                action: permission.action,
                resource: permission.resource,
                description: permission.description,
                isActive: true,
            },
            create: {
                name: permission.name,
                action: permission.action,
                resource: permission.resource,
                description: permission.description,
                isActive: true,
            },
        });
    }

    console.log(`✓ ${permissions.length} permissions synchronized\n`);

    // ----------------------------------------------------------
    // 2. Validate permissions
    // ----------------------------------------------------------

    console.log("🔎 Validating permissions...");

    const dbPermissions = await prisma.permission.findMany({
        where: {
            name: {
                in: permissions.map((permission) => permission.name),
            },
        },
    });

    const permissionMap = new Map(
        dbPermissions.map((permission) => [
            permission.name,
            permission.id,
        ]),
    );

    for (const permission of permissions) {
        if (!permissionMap.has(permission.name)) {
            throw new Error(
                `Missing permission: ${permission.name}`,
            );
        }
    }

    console.log("✓ All permissions validated\n");

    // ----------------------------------------------------------
    // 3. Synchronize roles
    // ----------------------------------------------------------

    console.log("👥 Synchronizing roles...");

    for (const role of roles) {
        const permissionIds = role.permissions.map(
            (permissionName) => {
                const permissionId = permissionMap.get(permissionName);

                if (!permissionId) {
                    throw new Error(
                        `Permission "${permissionName}" not found for role "${role.name}"`,
                    );
                }

                return { id: permissionId };
            },
        );

        await prisma.role.upsert({
            where: {
                name: role.name,
            },
            update: {
                description: role.description,
                isActive: true,
                permissions: {
                    set: permissionIds,
                },
            },
            create: {
                name: role.name,
                description: role.description,
                isActive: true,
                permissions: {
                    connect: permissionIds,
                },
            },
        });

        console.log(`✓ Role: ${role.name}`);
    }

    console.log(`✓ ${roles.length} roles synchronized\n`);

    // ----------------------------------------------------------
    // 4. Administrator configuration
    // ----------------------------------------------------------

    console.log("👤 Administrator configuration\n");

    const usernameInput = await askQuestion(
        "Administrator username [admin]: ",
    );

    const adminUsername = usernameInput || "admin";

    if (adminUsername.length < 3) {
        throw new Error(
            "Administrator username must contain at least 3 characters.",
        );
    }

    const adminPassword = await requestAdminPassword();

    // ----------------------------------------------------------
    // 5. Find administrator role
    // ----------------------------------------------------------

    const adminRole = await prisma.role.findUnique({
        where: {
            name: "Administrador",
        },
    });

    if (!adminRole) {
        throw new Error("Administrator role was not found.");
    }

    // ----------------------------------------------------------
    // 6. Hash administrator password
    // ----------------------------------------------------------

    console.log("\n🔒 Hashing administrator password...");

    const passwordHash = await bcrypt.hash(adminPassword, 12);

    // ----------------------------------------------------------
    // 7. Create / update administrator
    // ----------------------------------------------------------

    await prisma.user.upsert({
        where: {
            username: adminUsername,
        },
        update: {
            passwordHash,
            isActive: true,
            roles: {
                set: [{ id: adminRole.id }],
            },
        },
        create: {
            name: "Administrador del Sistema",
            username: adminUsername,
            email: null,
            passwordHash,
            isActive: true,
            roles: {
                connect: [{ id: adminRole.id }],
            },
        },
    });

    console.log("✓ Administrator synchronized\n");

    // ----------------------------------------------------------
    // 8. Create test users
    // ----------------------------------------------------------

    await seedTestUsers();

    // ----------------------------------------------------------
    // 9. Seed patients
    // ----------------------------------------------------------

    console.log("🧑‍⚕️ Seeding patients...");

    for (const patient of patients) {
        await prisma.patient.upsert({
            where: {
                curp: patient.curp,
            },
            update: patient,
            create: patient,
        });
    }

    console.log(`✓ ${patients.length} patients processed.\n`);

    // ----------------------------------------------------------
    // 10. Summary
    // ----------------------------------------------------------

    console.log("========================================");
    console.log("      SEED COMPLETED SUCCESSFULLY");
    console.log("========================================");
    console.log(`Permissions: ${permissions.length}`);
    console.log(`Roles:       ${roles.length}`);
    console.log(`Admin:       ${adminUsername}`);
    console.log(`Test users:  ${testUsers.length}`);
    console.log(`Patients:    ${patients.length}`);
    console.log("========================================");
    console.log("🎉 SAMI initialization completed!\n");
}

// ============================================================
// EXECUTION
// ============================================================

main()
    .catch((error: unknown) => {
        console.error("\n❌ Error executing SAMI seed:");

        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error(error);
        }

        process.exitCode = 1;
    })
    .finally(async () => {
        terminal.close();
        await prisma.$disconnect();
    });
