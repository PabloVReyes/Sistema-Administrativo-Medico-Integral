type Pagination = {
    skip?: number
    take?: number
}

export const getPagination = (
    page?: string | number,
    limit?: string | number
): Pagination => {

    const pageNumber = Number(page) || 1
    const limitNumber = Number(limit) || undefined

    if (!limitNumber) {
        return { skip: undefined, take: undefined }
    }

    return {
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber
    }
}

type PaginationMeta = {
    total: number
    page: number
    limit: number
    totalPages: number
    firstItem: number
    lastItem: number
}

export const buildPaginationMeta = (
    total: number,
    page?: number,
    limit?: number
): PaginationMeta => {
    const safeTotal = Math.max(0, Number(total) || 0);

    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    const safeLimit =
        Number.isInteger(parsedLimit) && parsedLimit > 0
            ? parsedLimit
            : safeTotal || 1;

    const totalPages = Math.ceil(safeTotal / safeLimit);

    const safePage =
        Number.isInteger(parsedPage) && parsedPage > 0
            ? Math.min(parsedPage, Math.max(totalPages, 1))
            : 1;

    const firstItem =
        safeTotal > 0
            ? (safePage - 1) * safeLimit + 1
            : 0;

    const lastItem =
        safeTotal > 0
            ? Math.min(safeTotal, safePage * safeLimit)
            : 0;

    return {
        total: safeTotal,
        page: safePage,
        limit: safeLimit,
        totalPages,
        firstItem,
        lastItem,
    };
};