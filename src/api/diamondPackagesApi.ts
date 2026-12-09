import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import type { ApiResponse } from "./api.types";
import { DiamondPackageEntity } from "@/mocks/data/mockEntities";
import type {
  CoinPackage,
  CoinPackageInput,
  CoinPackagePage,
  CoinPackageQuery,
} from "@/features/diamond-packages/types/diamondPackage.types";

type CoinPackageListResponse =
  | {
      success: boolean;
      message?: string;
      data: CoinPackage[];
      pagination: CoinPackagePage["pagination"];
    }
  | {
      success: boolean;
      message?: string;
      data: CoinPackagePage;
    };

export const diamondPackagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDiamondPackages: builder.query<ApiResponse<DiamondPackageEntity[]>, void>({
      query: () => "/diamond-packages",
      providesTags: [API_TAGS.DiamondPackage],
    }),
    getCoinPackages: builder.query<CoinPackagePage, CoinPackageQuery>({
      query: (params) => ({ url: "/package", params }),
      transformResponse: (response: CoinPackageListResponse): CoinPackagePage =>
        "pagination" in response
          ? { data: response.data, pagination: response.pagination }
          : response.data,
      providesTags: (result) => [
        { type: API_TAGS.CoinPackage, id: "LIST" },
        ...(result?.data.map(({ _id }) => ({ type: API_TAGS.CoinPackage, id: _id })) ?? []),
      ],
    }),
    getCoinPackage: builder.query<CoinPackage, string>({
      query: (id) => `/package/${encodeURIComponent(id)}`,
      transformResponse: (response: ApiResponse<CoinPackage>) => response.data,
      providesTags: (_result, _error, id) => [{ type: API_TAGS.CoinPackage, id }],
    }),
    createCoinPackage: builder.mutation<CoinPackage, CoinPackageInput>({
      query: (body) => ({ url: "/package", method: "POST", body }),
      transformResponse: (response: ApiResponse<CoinPackage>) => response.data,
      invalidatesTags: [{ type: API_TAGS.CoinPackage, id: "LIST" }],
    }),
    updateCoinPackage: builder.mutation<
      CoinPackage,
      { id: string } & Partial<CoinPackageInput>
    >({
      query: ({ id, ...body }) => ({
        url: `/package/${encodeURIComponent(id)}`,
        method: "PATCH",
        body,
      }),
      transformResponse: (response: ApiResponse<CoinPackage>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.CoinPackage, id },
        { type: API_TAGS.CoinPackage, id: "LIST" },
      ],
    }),
    deleteCoinPackage: builder.mutation<void, string>({
      query: (id) => ({
        url: `/package/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: API_TAGS.CoinPackage, id },
        { type: API_TAGS.CoinPackage, id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetDiamondPackagesQuery,
  useGetCoinPackagesQuery,
  useGetCoinPackageQuery,
  useCreateCoinPackageMutation,
  useUpdateCoinPackageMutation,
  useDeleteCoinPackageMutation,
} = diamondPackagesApi;
