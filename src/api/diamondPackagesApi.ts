import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import { ApiResponse } from "./api.types";
import { DiamondPackageEntity } from "@/mocks/data/mockEntities";

export const diamondPackagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDiamondPackages: builder.query<ApiResponse<DiamondPackageEntity[]>, void>({
      query: () => "/diamond-packages",
      providesTags: [API_TAGS.DiamondPackage],
    }),
  }),
});

export const { useGetDiamondPackagesQuery } = diamondPackagesApi;
