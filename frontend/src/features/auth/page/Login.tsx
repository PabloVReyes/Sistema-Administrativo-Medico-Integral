import { AlertCircleIcon } from "lucide-react";
import { IcHospital, IcAlert, IcLock } from "../../../components/Icons";
import { useAuth } from "../store/auth";
import { Alert, Button, PasswordInput, Stack, Text, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";

export const Login = () => {
    const login = useAuth((state) => state.login)
    const isLoading = useAuth((state) => state.isLoading)
    const error = useAuth((state) => state.error);
    const clearError = useAuth((state) => state.clearError);

    const form = useForm({
        mode: 'uncontrolled',
        initialValues: {
            user: '',
            password: '',
        },

        validate: {
            user: (value) =>
                value.trim().length === 0
                    ? 'Ingresa tu usuario'
                    : null,

            password: (value) =>
                value.length === 0
                    ? 'Ingresa tu contraseña'
                    : null,
        },
    });

    const handleSubmit = async (values: typeof form.values) => {
        const { user, password } = values
        clearError();
        await login(user.trim(), password);
    };

    return (
        <div className="login-page">
            {/* Background pattern */}
            <div style={{
                position: "absolute", inset: 0,
                backgroundImage: `radial-gradient(circle at 20% 50%, rgba(8,145,178,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 40%)`,
                pointerEvents: "none",
            }} />

            <div style={{ position: "relative", width: "100%", maxWidth: 420 }}>
                {/* Hospital name above card */}
                <div style={{ textAlign: "center", marginBottom: 28 }}>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>
                        Hospital General Altotonga
                    </div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", fontWeight: 400 }}>
                        "Eufrosina Camacho" · Altotonga, Veracruz
                    </div>
                </div>

                <div className="login-card">
                    {/* Logo */}
                    <div style={{ textAlign: "center", marginBottom: 28 }}>
                        <div style={{
                            width: 72, height: 72, borderRadius: 16,
                            background: "linear-gradient(135deg, #1a3a5c 0%, #0891b2 100%)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            margin: "0 auto 16px",
                            boxShadow: "0 8px 20px rgba(26,58,92,0.3)",
                        }}>
                            <IcHospital size={36} className="" />
                        </div>
                        <div style={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontSize: 28, fontWeight: 800, color: "var(--primary)",
                            letterSpacing: "-0.02em",
                        }}>SAMI</div>
                        <div style={{ fontSize: 12.5, color: "var(--text-muted)", fontWeight: 500, marginTop: 2 }}>
                            Sistema Administrativo Médico Integral
                        </div>
                    </div>

                    <form onSubmit={form.onSubmit(handleSubmit)}>
                        <Stack>
                            {error && (
                                <Alert color="red" variant="light" icon={<AlertCircleIcon />} title={error} />
                            )}

                            <TextInput
                                label="Usuario"
                                withAsterisk
                                placeholder="Nombre de usuario"
                                key={form.key('user')}
                                {...form.getInputProps('user')}
                            />

                            <PasswordInput
                                label="Contraseña"
                                placeholder="••••••••"
                                key={form.key('password')}
                                {...form.getInputProps('password')}
                            />

                            <Button
                                loading={isLoading}
                                type="submit"
                            >
                                Iniciar sesión
                            </Button>
                        </Stack>
                    </form>

                    <div style={{ textAlign: "center", marginTop: 14 }}>
                        <span style={{ fontSize: 13, color: "var(--secondary)", cursor: "pointer", fontWeight: 500 }}>
                            ¿Olvidaste tu contraseña?
                        </span>
                    </div>
                </div>

                <div style={{
                    marginTop: 24, padding: "12px 14px",
                    background: "#f8fafc", borderRadius: 8,
                    border: "1px solid var(--border)",
                    display: "flex", alignItems: "flex-start", gap: 8,
                }}>
                    <IcLock size={14} style={{ flexShrink: 0, marginTop: 1, color: "var(--text-muted)" }} />
                    <p style={{ fontSize: 11.5, color: "var(--text-muted)", margin: 0, lineHeight: 1.5 }}>
                        El acceso está restringido a personal autorizado del Hospital General Altotonga. Los intentos de acceso no autorizados son monitoreados y pueden ser reportados.
                    </p>
                </div>
            </div>

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
}