import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
export type AgencyStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
export type SellerStatus = "NONE" | "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
export type AgencyMemberStatus =
  | "ACTIVE"
  | "PENDING"
  | "LEFT"
  | "REMOVED"
  | "REJECTED"
  | "CANCELLED";

export interface AgencyPerson {
  _id: string;
  name: string;
  email?: string;
  contact?: string;
  profile?: string | null;
  country?: string;
  city?: string;
  level?: number;
  role?: string;
}

export interface AgencySummary {
  _id: string;
  name: string;
  owner: AgencyPerson;
  contact: string;
  nidNumber: string;
  nidFront: string;
  nidBack: string;
  tinNumber?: string;
  status: AgencyStatus;
  rejectReason: string | null;
  sellerStatus: SellerStatus;
  sellerNote?: string;
  source?: "APP" | "DASHBOARD";
  emailVerified?: boolean;
  memberCount: number;
  appliedAt: string;
  reviewedBy?: AgencyPerson | null;
  overview?: AgencyOverview;
}

export interface AgencyAdminStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  suspended: number;
  sellers: { pending: number; approved: number; suspended: number };
}

export interface CommissionSlab {
  minHosts: number;
  percent: number;
}

export interface AgencyOverview {
  status: AgencyStatus;
  sellerStatus: SellerStatus;
  activeHosts: number;
  pendingRequests: number;
  currentMonth: {
    month: string;
    hostCount: number;
    totalHostCoins: number;
    percent: number;
    estimatedCoins: number;
    percentWithActiveHosts: number;
  };
  lastEarning: {
    month: string;
    hostCount: number;
    percent: number;
    totalHostCoins: number;
    agencyCoins: number;
    status: "CREDITED" | "HELD";
  } | null;
  totalEarnedCoins: number;
  heldCoins: number;
  coins: number;
  sellerDiamonds: number;
  slabs: CommissionSlab[];
}

export interface AgencyHostMember {
  _id: string;
  host: AgencyPerson;
  status: AgencyMemberStatus;
  joinedAt: string;
  endedAt?: string | null;
  thisMonthCoins: number;
}

export interface AgencyHostBreakdown {
  member: AgencyHostMember;
  month: string;
  thisMonth: { total: number; byType: Record<string, number> };
  sinceJoined: { total: number; byType: Record<string, number> };
}

export interface AgencyEarning {
  _id: string;
  month: string;
  hostCount: number;
  percent: number;
  totalHostCoins: number;
  agencyCoins: number;
  status: "CREDITED" | "HELD";
  creditedAt: string | null;
  hosts: { host: AgencyPerson; coins: number; from: string; to: string }[];
}

export interface AgencyJoinRequest {
  _id: string;
  host: AgencyPerson;
  status: "PENDING" | "APPROVED" | "REJECTED";
  requestedAt: string;
}

export interface SellerPackage {
  _id: string;
  title: string;
  price: number;
  diamonds: number;
  isActive: boolean;
}

export interface SellerOrder {
  _id: string;
  agency?: { _id?: string; name: string };
  seller?: AgencyPerson;
  package: SellerPackage;
  price: number;
  diamonds: number;
  paymentMethod: { name: string; label: string; phoneNumber: string };
  paymentReceivedPhoneNumber: string;
  transactionId: string;
  status: "pending" | "success" | "failed";
  reviewedBy?: AgencyPerson | null;
  reviewNote?: string | null;
  createdAt: string;
}

export interface SellerTransfer {
  _id: string;
  sender: AgencyPerson;
  receiver: AgencyPerson;
  amount: number;
  currency: "DIAMOND";
  note?: string;
  createdAt: string;
}

export interface AgencyApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: { page: number; limit: number; total: number; totalPage: number };
}

export interface AgencyListParams {
  page?: number;
  limit?: number;
  status?: AgencyStatus;
  sellerStatus?: SellerStatus;
  searchTerm?: string;
}

export interface ListParams {
  page?: number;
  limit?: number;
  status?: string;
  searchTerm?: string;
  agency?: string;
}

export interface AgencyMe extends AgencySummary {
  owner: AgencyPerson;
  coins: number;
  sellerDiamonds: number;
}

const agencyTag = (id: string) => ({ type: API_TAGS.Agency, id });
const agencyListTag = agencyTag("LIST");
const agencyAdminTags = [agencyListTag, agencyTag("STATS")];

export const agencyDashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAgencyAdminList: builder.query<AgencyApiResponse<AgencySummary[]>, AgencyListParams>({
      query: (params) => ({ url: "/agency/admin", params }),
      providesTags: (result) => [
        agencyListTag,
        ...(result?.data ?? []).map(({ _id }) => agencyTag(_id)),
      ],
    }),
    getAgencyAdminStats: builder.query<AgencyApiResponse<AgencyAdminStats>, void>({
      query: () => "/agency/admin/stats",
      providesTags: [agencyTag("STATS")],
    }),
    getAgencyAdmin: builder.query<AgencyApiResponse<AgencySummary>, string>({
      query: (id) => `/agency/admin/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [agencyTag(id)],
    }),
    getAgencyAdminHosts: builder.query<AgencyApiResponse<AgencyHostMember[]>, { id: string; status?: AgencyMemberStatus; searchTerm?: string }>({
      query: ({ id, ...params }) => ({ url: `/agency/admin/${encodeURIComponent(id)}/hosts`, params }),
      providesTags: (_result, _error, { id }) => [agencyTag(id)],
    }),
    getAgencyAdminEarnings: builder.query<AgencyApiResponse<AgencyEarning[]>, string>({
      query: (id) => `/agency/admin/${encodeURIComponent(id)}/earnings`,
      providesTags: (_result, _error, id) => [agencyTag(id)],
    }),
    getAgencyAdminTransfers: builder.query<AgencyApiResponse<SellerTransfer[]>, ListParams>({
      query: (params) => ({ url: "/agency/admin/seller-transfers", params }),
      providesTags: [agencyTag("TRANSFERS")],
    }),
    reviewAgency: builder.mutation<AgencyApiResponse<{ agency: AgencySummary; emailSent: boolean }>, { id: string; status: "APPROVED" | "REJECTED"; reason?: string }>({
      query: ({ id, ...body }) => ({ url: `/agency/admin/${encodeURIComponent(id)}/review`, method: "PATCH", body }),
      invalidatesTags: (_result, _error, { id }) => [...agencyAdminTags, agencyTag(id)],
    }),
    setAgencyStatus: builder.mutation<AgencyApiResponse<{ agency: AgencySummary; emailSent?: boolean }>, { id: string; status: "APPROVED" | "SUSPENDED"; reason?: string }>({
      query: ({ id, ...body }) => ({ url: `/agency/admin/${encodeURIComponent(id)}/status`, method: "PATCH", body }),
      invalidatesTags: (_result, _error, { id }) => [...agencyAdminTags, agencyTag(id)],
    }),
    resetAgencyPassword: builder.mutation<AgencyApiResponse<{ emailSent: boolean }>, string>({
      query: (id) => ({ url: `/agency/admin/${encodeURIComponent(id)}/reset-password`, method: "POST" }),
      invalidatesTags: (_result, _error, id) => [agencyTag(id)],
    }),
    setAgencySellerStatus: builder.mutation<AgencyApiResponse<AgencySummary>, { id: string; status: "APPROVED" | "REJECTED" | "SUSPENDED" }>({
      query: ({ id, ...body }) => ({ url: `/agency/admin/${encodeURIComponent(id)}/seller`, method: "PATCH", body }),
      invalidatesTags: (_result, _error, { id }) => [...agencyAdminTags, agencyTag(id)],
    }),
    getSellerPackagesAdmin: builder.query<AgencyApiResponse<SellerPackage[]>, void>({
      query: () => "/agency/admin/seller-packages",
      providesTags: [agencyTag("SELLER_PACKAGES")],
    }),
    createSellerPackage: builder.mutation<AgencyApiResponse<SellerPackage>, Omit<SellerPackage, "_id">>({
      query: (body) => ({ url: "/agency/admin/seller-packages", method: "POST", body }),
      invalidatesTags: [agencyTag("SELLER_PACKAGES")],
    }),
    updateSellerPackage: builder.mutation<AgencyApiResponse<SellerPackage>, { id: string; body: Partial<Omit<SellerPackage, "_id">> }>({
      query: ({ id, body }) => ({ url: `/agency/admin/seller-packages/${encodeURIComponent(id)}`, method: "PATCH", body }),
      invalidatesTags: [agencyTag("SELLER_PACKAGES")],
    }),
    deleteSellerPackage: builder.mutation<AgencyApiResponse<SellerPackage>, string>({
      query: (id) => ({ url: `/agency/admin/seller-packages/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: [agencyTag("SELLER_PACKAGES")],
    }),
    getSellerOrdersAdmin: builder.query<AgencyApiResponse<SellerOrder[]>, ListParams>({
      query: (params) => ({ url: "/agency/admin/seller-orders", params }),
      providesTags: [agencyTag("SELLER_ORDERS")],
    }),
    reviewSellerOrder: builder.mutation<AgencyApiResponse<SellerOrder>, { id: string; status: "success" | "failed"; note?: string }>({
      query: ({ id, ...body }) => ({ url: `/agency/admin/seller-orders/${encodeURIComponent(id)}/status`, method: "PATCH", body }),
      invalidatesTags: [agencyTag("SELLER_ORDERS"), ...agencyAdminTags],
    }),
    getAgencyCommissionSettings: builder.query<AgencyApiResponse<{ slabs: CommissionSlab[]; updatedBy: AgencyPerson | null; updatedAt: string | null }>, void>({
      query: () => "/agency/admin/settings",
      providesTags: [agencyTag("COMMISSION_SETTINGS")],
    }),
    updateAgencyCommissionSettings: builder.mutation<AgencyApiResponse<{ slabs: CommissionSlab[] }>, { slabs: CommissionSlab[] }>({
      query: (body) => ({ url: "/agency/admin/settings", method: "PATCH", body }),
      invalidatesTags: [agencyTag("COMMISSION_SETTINGS"), ...agencyAdminTags],
    }),
    settleAgencyMonth: builder.mutation<AgencyApiResponse<{ month: string; agencies: number; settled: number; alreadySettled: number; creditedCoins: number }>, { month: string }>({
      query: (body) => ({ url: "/agency/admin/settle", method: "POST", body }),
      invalidatesTags: [...agencyAdminTags],
    }),

    getAgencyMe: builder.query<AgencyApiResponse<AgencyMe>, void>({
      query: () => "/agency/me",
      providesTags: [agencyTag("ME")],
    }),
    getAgencyOverview: builder.query<AgencyApiResponse<AgencyOverview>, void>({
      query: () => "/agency/me/overview",
      providesTags: [agencyTag("OVERVIEW")],
    }),
    getAgencyJoinRequests: builder.query<AgencyApiResponse<AgencyJoinRequest[]>, { page?: number; limit?: number }>({
      query: (params) => ({ url: "/agency/me/requests", params }),
      providesTags: [agencyTag("JOIN_REQUESTS")],
    }),
    updateAgencyJoinRequest: builder.mutation<AgencyApiResponse<AgencyJoinRequest>, { id: string; status: "APPROVED" | "REJECTED" }>({
      query: ({ id, ...body }) => ({ url: `/agency/me/requests/${encodeURIComponent(id)}`, method: "PATCH", body }),
      invalidatesTags: [agencyTag("JOIN_REQUESTS"), agencyTag("OVERVIEW"), agencyTag("HOSTS")],
    }),
    getAgencyMyHosts: builder.query<AgencyApiResponse<AgencyHostMember[]>, { page?: number; limit?: number; searchTerm?: string }>({
      query: (params) => ({ url: "/agency/me/hosts", params }),
      providesTags: [agencyTag("HOSTS")],
    }),
    getAgencyMyHost: builder.query<AgencyApiResponse<AgencyHostBreakdown>, string>({
      query: (hostUserId) => `/agency/me/hosts/${encodeURIComponent(hostUserId)}`,
      providesTags: (_result, _error, id) => [agencyTag(`HOST:${id}`)],
    }),
    removeAgencyHost: builder.mutation<AgencyApiResponse<AgencyHostMember>, string>({
      query: (hostUserId) => ({ url: `/agency/me/hosts/${encodeURIComponent(hostUserId)}`, method: "DELETE" }),
      invalidatesTags: [agencyTag("HOSTS"), agencyTag("OVERVIEW")],
    }),
    getAgencyMyEarnings: builder.query<AgencyApiResponse<AgencyEarning[]>, { page?: number; limit?: number }>({
      query: (params) => ({ url: "/agency/me/earnings", params }),
      providesTags: [agencyTag("EARNINGS")],
    }),
    applyForSeller: builder.mutation<AgencyApiResponse<AgencyMe>, void>({
      query: () => ({ url: "/agency/me/seller/apply", method: "POST" }),
      invalidatesTags: [agencyTag("ME"), agencyTag("OVERVIEW")],
    }),
    updateSellerProfile: builder.mutation<AgencyApiResponse<AgencyMe>, { sellerNote: string }>({
      query: (body) => ({ url: "/agency/me/seller/profile", method: "PATCH", body }),
      invalidatesTags: [agencyTag("ME")],
    }),
    getSellerPackages: builder.query<AgencyApiResponse<SellerPackage[]>, void>({
      query: () => "/agency/me/seller/packages",
      providesTags: [agencyTag("SELLER_PACKAGES")],
    }),
    createSellerOrder: builder.mutation<AgencyApiResponse<SellerOrder>, { package: string; paymentMethod: string; paymentReceivedPhoneNumber: string; transactionId: string }>({
      query: (body) => ({ url: "/agency/me/seller/orders", method: "POST", body }),
      invalidatesTags: [agencyTag("MY_SELLER_ORDERS"), agencyTag("ME"), agencyTag("OVERVIEW")],
    }),
    getMySellerOrders: builder.query<AgencyApiResponse<SellerOrder[]>, { status?: string; page?: number; limit?: number }>({
      query: (params) => ({ url: "/agency/me/seller/orders", params }),
      providesTags: [agencyTag("MY_SELLER_ORDERS")],
    }),
    lookupSellerReceiver: builder.query<AgencyApiResponse<AgencyPerson>, string>({
      query: (userId) => ({ url: "/agency/me/seller/lookup", params: { userId } }),
    }),
    transferSellerDiamonds: builder.mutation<AgencyApiResponse<{ transaction: SellerTransfer; sellerDiamonds: number; replayed: boolean }>, { userId: string; diamonds: number; idempotencyKey: string; note?: string }>({
      query: (body) => ({ url: "/agency/me/seller/transfer", method: "POST", body }),
      invalidatesTags: [agencyTag("MY_SELLER_TRANSFERS"), agencyTag("ME"), agencyTag("OVERVIEW")],
    }),
    getMySellerTransfers: builder.query<AgencyApiResponse<SellerTransfer[]>, { page?: number; limit?: number }>({
      query: (params) => ({ url: "/agency/me/seller/transfers", params }),
      providesTags: [agencyTag("MY_SELLER_TRANSFERS")],
    }),
    changeAgencyPassword: builder.mutation<AgencyApiResponse<null>, { currentPassword: string; newPassword: string }>({
      query: (body) => ({ url: "/agency/me/password", method: "PATCH", body }),
    }),
  }),
});

export const {
  useGetAgencyAdminListQuery,
  useGetAgencyAdminStatsQuery,
  useGetAgencyAdminQuery,
  useGetAgencyAdminHostsQuery,
  useGetAgencyAdminEarningsQuery,
  useGetAgencyAdminTransfersQuery,
  useReviewAgencyMutation,
  useSetAgencyStatusMutation,
  useResetAgencyPasswordMutation,
  useSetAgencySellerStatusMutation,
  useGetSellerPackagesAdminQuery,
  useCreateSellerPackageMutation,
  useUpdateSellerPackageMutation,
  useDeleteSellerPackageMutation,
  useGetSellerOrdersAdminQuery,
  useReviewSellerOrderMutation,
  useGetAgencyCommissionSettingsQuery,
  useUpdateAgencyCommissionSettingsMutation,
  useSettleAgencyMonthMutation,
  useGetAgencyMeQuery,
  useGetAgencyOverviewQuery,
  useGetAgencyJoinRequestsQuery,
  useUpdateAgencyJoinRequestMutation,
  useGetAgencyMyHostsQuery,
  useGetAgencyMyHostQuery,
  useRemoveAgencyHostMutation,
  useGetAgencyMyEarningsQuery,
  useApplyForSellerMutation,
  useUpdateSellerProfileMutation,
  useGetSellerPackagesQuery,
  useCreateSellerOrderMutation,
  useGetMySellerOrdersQuery,
  useLazyLookupSellerReceiverQuery,
  useTransferSellerDiamondsMutation,
  useGetMySellerTransfersQuery,
  useChangeAgencyPasswordMutation,
} = agencyDashboardApi;
