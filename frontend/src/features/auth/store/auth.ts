
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { loginApi } from "../api";
import { isAxiosError } from "axios";

export interface User {
    id: string;
    username: string;
    name: string;
    roles: string[];
    permissions: string[];
}

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    error: string | null;

    login: (username: string, password: string) => Promise<void>;
    logout: () => void;
    reload: () => void;
    clearError: () => void;
}

export const useAuth = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isLoading: false,
            error: null,

            login: async (username, password) => {
                set({
                    isLoading: true,
                    error: null,
                });

                try {
                    const response = await loginApi(username, password);
                    const { user, token } = response.data;

                    console.log(user)

                    set({
                        user,
                        token,
                        isLoading: false,
                        error: null,
                    });
                }
                catch (error) {
                    let message = "Ocurrió un error al iniciar sesión";

                    if (isAxiosError(error)) {
                        message =
                            error.response?.data?.message ??
                            error.response?.data?.error ??
                            (error.response
                                ? `Error HTTP ${error.response.status}`
                                : "No se pudo conectar con el servidor");
                    }

                    set({
                        user: null,
                        token: null,
                        isLoading: false,
                        error: message,
                    });
                }
            },

            logout: () => {
                set({
                    user: null,
                    token: null,
                    isLoading: false,
                    error: null,
                });
            },

            reload: () => {
                set({ isLoading: true });
            },

            clearError: () => {
                set({ error: null });
            },
        }),
        {
            name: "sami-auth",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                user: state.user,
                token: state.token,
            }),
        }
    )
);
