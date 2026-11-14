export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
  status?: string;
  role?: string;
  from?: string;
  to?: string;
  agencyId?: string;
}

export interface ApiErrorResponse {
  status: number;
  data: {
    success: false;
    message: string;
    errors?: Record<string, string[]>;
  };
}
