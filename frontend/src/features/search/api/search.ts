import { api } from "@/services";
import { SearchResponse, SearchFilters } from "../types/search";

export const searchApi = (filters: SearchFilters) => {
    return api.get<SearchResponse>("/search", { params: filters });
};
