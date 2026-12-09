import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";

export interface GiftCategory {
  _id: string;
  name: string;
  icon?: string | null;
  sortOrder: number;
  isActive: boolean;
  giftCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface GiftCategoryRef {
  _id: string;
  name: string;
  isActive: boolean;
}

export interface Gift {
  _id: string;
  category: GiftCategoryRef | string;
  name: string;
  emoji: string;
  svga: string;
  price: number;
  adminCommissionPercent: number | null;
  effectiveCommissionPercent: number;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GiftCategoryInput {
  name?: string;
  sortOrder?: number;
  isActive?: boolean;
  image?: File;
}

export interface GiftInput {
  category?: string;
  name?: string;
  price?: number;
  adminCommissionPercent?: number | null;
  sortOrder?: number;
  isActive?: boolean;
  giftEmoji?: File;
  giftSvga?: File;
}

export interface GiftPage {
  data: Gift[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export interface GiftSettings {
  defaultAdminCommissionPercent: number;
  updatedBy?: { _id: string; name: string } | null;
  updatedAt?: string;
}

export type GiftCatalogueCategory = Pick<
  GiftCategory,
  "_id" | "name" | "icon" | "sortOrder"
> & {
  gifts: Pick<Gift, "_id" | "name" | "emoji" | "svga" | "price" | "sortOrder">[];
};

interface GiftCategoryListResponse {
  data: GiftCategory[];
}

interface GiftCategoryResponse {
  data: GiftCategory;
}

interface GiftResponse {
  data: Gift;
}

interface GiftListResponse {
  data: Gift[];
  pagination: GiftPage["pagination"];
}

interface GiftCatalogueResponse {
  data: GiftCatalogueCategory[];
}

interface GiftSettingsResponse {
  data: GiftSettings;
}

function toFormData(values: GiftCategoryInput | GiftInput): FormData {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === "") return;
    if (key === "adminCommissionPercent" && value === null) {
      formData.append(key, "null");
      return;
    }
    if (value === null) return;
    if (typeof File !== "undefined" && value instanceof File) {
      formData.append(key, value);
    } else {
      formData.append(key, String(value));
    }
  });
  return formData;
}

export const giftsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGiftSettings: builder.query<GiftSettings, void>({
      query: () => "/gifts/settings",
      transformResponse: (response: GiftSettingsResponse) => response.data,
      providesTags: [API_TAGS.Settings],
    }),

    updateGiftSettings: builder.mutation<
      GiftSettings,
      Pick<GiftSettings, "defaultAdminCommissionPercent">
    >({
      query: (body) => ({
        url: "/gifts/settings",
        method: "PATCH",
        body,
      }),
      transformResponse: (response: GiftSettingsResponse) => response.data,
      invalidatesTags: [API_TAGS.Settings, { type: API_TAGS.Gift, id: "LIST" }],
    }),

    getGiftCategories: builder.query<GiftCategory[], { isActive?: boolean } | void>({
      query: (params) => ({
        url: "/gift-categories/admin",
        params: params ?? undefined,
      }),
      transformResponse: (response: GiftCategoryListResponse) => response.data,
      providesTags: (result) => [
        { type: API_TAGS.GiftCategory, id: "LIST" },
        ...(result?.map(({ _id }) => ({ type: API_TAGS.GiftCategory, id: _id })) ?? []),
      ],
    }),

    createGiftCategory: builder.mutation<GiftCategory, GiftCategoryInput>({
      query: (body) => ({
        url: "/gift-categories",
        method: "POST",
        body: toFormData(body),
      }),
      transformResponse: (response: GiftCategoryResponse) => response.data,
      invalidatesTags: [
        { type: API_TAGS.GiftCategory, id: "LIST" },
        { type: API_TAGS.Gift, id: "CATALOGUE" },
      ],
    }),

    updateGiftCategory: builder.mutation<
      GiftCategory,
      { id: string } & GiftCategoryInput
    >({
      query: ({ id, ...body }) => ({
        url: `/gift-categories/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: toFormData(body),
      }),
      transformResponse: (response: GiftCategoryResponse) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.GiftCategory, id },
        { type: API_TAGS.GiftCategory, id: "LIST" },
        { type: API_TAGS.Gift, id: "CATALOGUE" },
      ],
    }),

    deleteGiftCategory: builder.mutation<void, string>({
      query: (id) => ({
        url: `/gift-categories/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: API_TAGS.GiftCategory, id },
        { type: API_TAGS.GiftCategory, id: "LIST" },
        { type: API_TAGS.Gift, id: "CATALOGUE" },
      ],
    }),

    getGifts: builder.query<
      GiftPage,
      { category?: string; isActive?: boolean; page?: number; limit?: number }
    >({
      query: (params) => ({ url: "/gifts/admin", params }),
      transformResponse: (response: GiftListResponse): GiftPage => ({
        data: response.data,
        pagination: response.pagination,
      }),
      providesTags: (result) => [
        { type: API_TAGS.Gift, id: "LIST" },
        ...(result?.data.map(({ _id }) => ({ type: API_TAGS.Gift, id: _id })) ?? []),
      ],
    }),

    createGift: builder.mutation<Gift, GiftInput>({
      query: (body) => ({
        url: "/gifts",
        method: "POST",
        body: toFormData(body),
      }),
      transformResponse: (response: GiftResponse) => response.data,
      invalidatesTags: [
        { type: API_TAGS.Gift, id: "LIST" },
        { type: API_TAGS.GiftCategory, id: "LIST" },
        { type: API_TAGS.Gift, id: "CATALOGUE" },
      ],
    }),

    updateGift: builder.mutation<Gift, { id: string } & GiftInput>({
      query: ({ id, ...body }) => ({
        url: `/gifts/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: toFormData(body),
      }),
      transformResponse: (response: GiftResponse) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Gift, id },
        { type: API_TAGS.Gift, id: "LIST" },
        { type: API_TAGS.GiftCategory, id: "LIST" },
        { type: API_TAGS.Gift, id: "CATALOGUE" },
      ],
    }),

    deleteGift: builder.mutation<void, string>({
      query: (id) => ({
        url: `/gifts/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: API_TAGS.Gift, id },
        { type: API_TAGS.Gift, id: "LIST" },
        { type: API_TAGS.GiftCategory, id: "LIST" },
        { type: API_TAGS.Gift, id: "CATALOGUE" },
      ],
    }),

    getGiftCatalogue: builder.query<GiftCatalogueCategory[], void>({
      query: () => "/gifts",
      transformResponse: (response: GiftCatalogueResponse) => response.data,
      providesTags: [
        { type: API_TAGS.Gift, id: "CATALOGUE" },
        { type: API_TAGS.GiftCategory, id: "CATALOGUE" },
      ],
    }),
  }),
});

export const {
  useGetGiftSettingsQuery,
  useUpdateGiftSettingsMutation,
  useGetGiftCategoriesQuery,
  useCreateGiftCategoryMutation,
  useUpdateGiftCategoryMutation,
  useDeleteGiftCategoryMutation,
  useGetGiftsQuery,
  useCreateGiftMutation,
  useUpdateGiftMutation,
  useDeleteGiftMutation,
  useGetGiftCatalogueQuery,
} = giftsApi;
