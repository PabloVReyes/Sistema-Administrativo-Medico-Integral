import { create } from "zustand";

import type { SearchResponse, SearchItem } from "../types/search";
import { searchApi } from "../api/search";
import { isAxiosError } from "axios";

interface SearchState {
    query: string;
    results: SearchResponse | null;
    isLoading: boolean;
    error: string | null;

    setQuery: (query: string) => void;
    search: () => Promise<void>;
    clearResults: () => void;
    reset: () => void;
}

const getErrorMessage = (error: unknown): string => {
    if (isAxiosError(error)) {
        return (
            error.response?.data?.message ??
            error.response?.data?.error ??
            (error.response
                ? `Error HTTP ${error.response.status}`
                : "No se pudo conectar con el servidor")
        );
    }

    return error instanceof Error ? error.message : "Ocurrió un error inesperado";
};

export const useSearchStore = create<SearchState>((set, get) => ({
    query: "",
    results: null,
    isLoading: false,
    error: null,

    setQuery: (query) => {
        set({ query, results: null, error: null });
    },

    search: async () => {
        const { query } = get();

        if (!query.trim()) {
            set({ results: null, error: null });
            return;
        }

        set({ isLoading: true, error: null });

        try {
            const response = await searchApi({ q: query.trim(), limit: 20 });

            set({
                results: response.data,
                isLoading: false,
                error: null,
            });
        } catch (error) {
            set({
                isLoading: false,
                error: getErrorMessage(error),
                results: null,
            });
        }
    },

    clearResults: () => {
        set({ results: null, error: null });
    },

    reset: () => {
        set({ query: "", results: null, isLoading: false, error: null });
    },
}));

export type { SearchItem };
