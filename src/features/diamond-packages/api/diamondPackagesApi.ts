import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse } from "@/services/api/api.types";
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
