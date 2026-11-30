import { useState } from "react";
import { IcCheck, IcAlert } from "../../../components/Icons";
import { useForm } from "@mantine/form";
import { Select, TextInput } from "@mantine/core";
import { DateInput } from '@mantine/dates';
import "../../../styles/DateInput.css";
import { usePatientsStore } from "../store";

interface PatientFormProps {
    onSave: () => void;
    onCancel: () => void;
}

// Validar nombres
const nameRegex = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'-]+$/;

// Validar teléfono mexicano (10 dígitos)
const validatePhone = (value: string) => {
    const digits = value.replace(/\D/g, "");
    return digits.length === 10;
};

// Validar correo electrónico
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Validar CURP (estructura de 18 caracteres)
const curpRegex =
    /^[A-Z][AEIOUX][A-Z]{2}\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[HM](AS|BC|BS|CC|CL|CM|CS|CH|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE)[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d$/;

// Validar fecha
const validateBirthDate = (value: Date | string | null) => {
    if (!value) return false;

    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) return false;

    const today = new Date();
    today.setHours(23, 59, 59, 999);

    return date <= today;
};

export const PatientForm = ({ onSave, onCancel }: PatientFormProps) => {
    const createPatient = usePatientsStore((state) => state.createPatient)
    
    const form = useForm({
        mode: "controlled",
        initialValues: {
            nombre: "",
            apPaterno: "",
            apMaterno: "",
            nacimiento: "",
            sexo: "",
            curp: "",
            telefono: "",
            correo: "",
            calle: "",
            colonia: "",
            municipio: "",
            sangre: "",
            alergias: "",
            emergenciaNombre: "",
            emergenciaTel: ""
        },
        validate: {
            nombre: (value: any) => {
                if (!value.trim()) return "El nombre es obligatorio";
                if (value.trim().length < 2)
                    return "El nombre debe tener al menos 2 caracteres";
                if (value.trim().length > 100)
                    return "El nombre no puede exceder 100 caracteres";
                if (!nameRegex.test(value))
                    return "El nombre contiene caracteres no permitidos";

                return null;
            },

            apPaterno: (value) => {
                if (!value.trim()) return "El apellido paterno es obligatorio";
                if (value.trim().length < 2)
                    return "Debe tener al menos 2 caracteres";
                if (!nameRegex.test(value))
                    return "El apellido contiene caracteres no permitidos";

                return null;
            },

            apMaterno: (value) => {
                if (!value.trim()) return "El apellido materno es obligatorio";
                if (value.trim().length < 2)
                    return "Debe tener al menos 2 caracteres";
                if (!nameRegex.test(value))
                    return "El apellido contiene caracteres no permitidos";

                return null;
            },

            nacimiento: (value) => {
                if (!value) return "La fecha de nacimiento es obligatoria";
                if (!validateBirthDate(value))
                    return "La fecha no es válida o es futura";

                return null;
            },

            sexo: (value) => {
                if (!value) return "Selecciona el sexo";

                if (!["Masculino", "Femenino"].includes(value))
                    return "Selecciona una opción válida";

                return null;
            },

            curp: (value) => {
                if (!value.trim()) return "La CURP es obligatoria";

                const curp = value.trim().toUpperCase();

                if (curp.length !== 18)
                    return "La CURP debe tener exactamente 18 caracteres";

                if (!curpRegex.test(curp))
                    return "La CURP no tiene un formato válido";

                return null;
            },

            // Datos de contacto
            telefono: (value) => {
                if (!value.trim()) return "El teléfono es obligatorio";

                if (!validatePhone(value))
                    return "Ingresa un teléfono válido de 10 dígitos";

                return null;
            },

            correo: (value) => {
                if (!value.trim()) return "El correo electrónico es obligatorio";

                if (value.length > 254)
                    return "El correo no puede exceder 254 caracteres";

                if (!emailRegex.test(value))
                    return "Ingresa un correo electrónico válido";

                return null;
            },

            calle: (value) => {
                if (!value.trim()) return "La calle y número son obligatorios";

                if (value.trim().length < 3)
                    return "Ingresa una dirección más completa";

                if (value.length > 150)
                    return "La dirección no puede exceder 150 caracteres";

                return null;
            },

            colonia: (value) => {
                if (!value.trim()) return "La colonia es obligatoria";

                if (value.trim().length < 2)
                    return "La colonia debe tener al menos 2 caracteres";

                if (value.length > 100)
                    return "La colonia no puede exceder 100 caracteres";

                return null;
            },

            municipio: (value) => {
                if (!value.trim()) return "El municipio es obligatorio";

                if (value.trim().length < 2)
                    return "El municipio debe tener al menos 2 caracteres";

                if (value.length > 100)
                    return "El municipio no puede exceder 100 caracteres";

                return null;
            },

            // Información adicional
            sangre: (value: any) => {
                if (!value) return "Selecciona el tipo de sangre";

                const validBloodTypes = [
                    "A+",
                    "A-",
                    "B+",
                    "B-",
                    "AB+",
                    "AB-",
                    "O+",
                    "O-",
                    "Desconocido",
                ];

                if (!validBloodTypes.includes(value))
                    return "Selecciona un tipo de sangre válido";

                return null;
            },

            alergias: (value) => {
                if (value.length > 500)
                    return "Las alergias no pueden exceder 500 caracteres";

                return null;
            },

            emergenciaNombre: (value) => {
                if (!value.trim())
                    return "El nombre del contacto de emergencia es obligatorio";

                if (value.trim().length < 3)
                    return "Ingresa el nombre completo del contacto";

                if (value.length > 150)
                    return "El nombre no puede exceder 150 caracteres";

                if (!nameRegex.test(value))
                    return "El nombre contiene caracteres no permitidos";

                return null;
            },

            emergenciaTel: (value) => {
                if (!value.trim())
                    return "El teléfono de emergencia es obligatorio";

                if (!validatePhone(value))
                    return "Ingresa un teléfono válido de 10 dígitos";

                return null;
            },
        }
    })


    const handleSubmit = (values: any) => {
        createPatient(values)
    };

    return (
        <div>
            <div className="section-header">
                <div>
                    <h1 className="page-title">Nuevo paciente</h1>
                    <p className="page-subtitle">Complete la información para registrar al paciente</p>
                </div>
            </div>

            <form onSubmit={form.onSubmit(handleSubmit)}>
                {/* Sección 1: Datos personales */}
                <div className="card" style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--primary)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>1</div>
                        <span className="card-title">Datos personales</span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px 16px" }}>
                        <TextInput
                            withAsterisk
                            label="Nombre(s)"
                            placeholder="Ej. Pablo"
                            key={form.key("nombre")}
                            {...form.getInputProps("nombre")}
                        />
                        <TextInput
                            withAsterisk
                            label="Apellido paterno"
                            placeholder="Ej. González"
                            key={form.key("apPaterno")}
                            {...form.getInputProps("apPaterno")}
                        />
                        <TextInput
                            withAsterisk
                            label="Apellido materno"
                            placeholder="Ej. Hernández"
                            key={form.key("apMaterno")}
                            {...form.getInputProps("apMaterno")}
                        />
                        <DateInput
                            label="Fecha de nacimiento"
                            placeholder="Seleccionar fecha"
                            valueFormat="DD/MM/YYYY"
                            locale="es"
                            maxDate={new Date()}
                            firstDayOfWeek={0}
                            size="sm"
                            radius="md"
                            clearable
                            classNames={{
                                root: "sami-date-input",
                                input: "sami-date-input-input",
                                dropdown: "sami-date-dropdown",
                                calendarHeader: "sami-date-header",
                                calendarHeaderControl: "sami-date-nav",
                                calendarHeaderControlIcon: "sami-date-nav-icon",
                                calendarHeaderLevel: "sami-date-header-level",
                                weekdays: "sami-date-weekdays",
                                weekday: "sami-date-weekday",
                                day: "sami-date-day",
                                monthPickerControl: "sami-date-picker-control",
                                yearPickerControl: "sami-date-picker-control",
                                monthCell: "sami-date-picker-cell",
                                yearCell: "sami-date-picker-cell",
                            }}
                            popoverProps={{
                                shadow: "md",
                                radius: "lg",
                                withinPortal: true,
                            }}
                            key={form.key("nacimiento")}
                            {...form.getInputProps("nacimiento")}
                        />
                        <Select
                            withAsterisk
                            label="Sexo"
                            placeholder="Seleccionar"
                            data={["Masculino", "Femenino"]}
                            key={form.key("sexo")}
                            {...form.getInputProps("sexo")}
                        />
                        <TextInput
                            withAsterisk
                            label="CURP"
                            placeholder="XXXX000000XXXXXXXX"
                            key={form.key("curp")}
                            {...form.getInputProps("curp")}
                            maxLength={18}
                            styles={{ input: { textTransform: "uppercase" } }}
                            onChange={(event) => {
                                form.setFieldValue(
                                    "curp",
                                    event.currentTarget.value.toUpperCase()
                                );
                            }}
                        />
                    </div>
                </div>

                {/* Sección 2: Datos de contacto */}
                <div className="card" style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--secondary)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>2</div>
                        <span className="card-title">Datos de contacto</span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px 16px" }}>
                        <TextInput
                            withAsterisk
                            label="Teléfono"
                            placeholder="2285410032"
                            key={form.key("telefono")}
                            {...form.getInputProps("telefono")}
                            maxLength={10}
                            inputMode="numeric"
                        />
                        <TextInput
                            withAsterisk
                            label="Correo electrónico"
                            placeholder="paciente@correo.com"
                            key={form.key("correo")}
                            {...form.getInputProps("correo")}
                        />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "20px 16px", marginTop: "20px" }}>
                        <TextInput
                            withAsterisk
                            label="Calle y número"
                            placeholder="Ej. Av. Hidalgo 124"
                            key={form.key("calle")}
                            {...form.getInputProps("calle")}
                        />
                        <TextInput
                            withAsterisk
                            label="Colonia"
                            placeholder="Ej. Centro"
                            key={form.key("colonia")}
                            {...form.getInputProps("colonia")}
                        />
                        <TextInput
                            withAsterisk
                            label="Municipio"
                            placeholder="Ej. Altotonga"
                            key={form.key("municipio")}
                            {...form.getInputProps("municipio")}
                        />
                    </div>
                </div>

                {/* Sección 3: Información adicional */}
                <div className="card" style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#7c3aed", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>3</div>
                        <span className="card-title">Información adicional</span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "0 16px" }}>
                        <Select
                            withAsterisk
                            label="Tipo de sangre"
                            placeholder="Seleccionar"
                            data={["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Desconocido"]}
                            key={form.key("sangre")}
                            {...form.getInputProps("sangre")}
                        />
                        <TextInput
                            label="Alergias conocidas"
                            placeholder="Ej. Penicilina, Aspirina, Látex (separadas por coma)"
                            key={form.key("alergias")}
                            {...form.getInputProps("alergias")}
                        />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px", marginTop: "20px" }}>
                        <TextInput
                            withAsterisk
                            label="Nombre del contacto de emergencia"
                            placeholder="Nombre completo"
                            key={form.key("emergenciaNombre")}
                            {...form.getInputProps("emergenciaNombre")}
                        />
                        <TextInput
                            withAsterisk
                            label="Teléfono de emergencia"
                            placeholder="2280000000"
                            key={form.key("emergenciaTel")}
                            {...form.getInputProps("emergenciaTel")}
                            maxLength={10}
                            inputMode="numeric"
                        />
                    </div>
                </div>

                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                    <button type="button" className="btn btn-outline" onClick={onCancel}>Cancelar</button>
                    <button type="submit" className="btn btn-primary"><IcCheck size={13} /> Guardar paciente</button>
                </div>
            </form>
        </div>
    );
}
