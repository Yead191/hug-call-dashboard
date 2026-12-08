import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";

export type TicketStatus = "PENDING" | "IN_PROGRESS" | "RESOLVED";

export interface SupportAdminRef {
  _id: string;
  name: string;
  email?: string;
  profile?: string | null;
  role: string;
}

export interface SupportUserRef {
  _id: string;
  name: string;
  profile?: string | null;
  email: string;
}

export interface SupportAttachment {
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
  kind: "IMAGE" | "VIDEO" | "FILE";
}

export interface SupportTicket {
  _id: string;
  ticketNo: string;
  user: SupportUserRef;
  email: string;
  issueType?: string;
  subject: string;
  description: string;
  attachments: SupportAttachment[];
  status: TicketStatus;
  assignedTo?: SupportAdminRef | null;
  assignedBy?: SupportAdminRef | null;
  assignedAt?: string;
  resolutionMessage?: string;
  resolvedBy?: SupportAdminRef | null;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportNote {
  _id: string;
  ticket: string;
  author: SupportAdminRef;
  text: string;
  createdAt: string;
}

export interface SupportAssignableAdmin {
  _id: string;
  name: string;
  email: string;
  profile?: string | null;
  role: "SUB_ADMIN";
  isBanned?: boolean;
}

export interface SupportAssignableAdminPage {
  success: boolean;
  message?: string;
  data: SupportAssignableAdmin[];
  pagination: {
    limit: number;
    hasMore: boolean;
    nextCursor: string | null;
  };
}

export interface SupportStats {
  total: number;
  byStatus: Record<TicketStatus, number>;
  open: number;
  unassigned: number;
  assignedToMe: number;
  createdToday: number;
  resolvedToday: number;
  avgResolutionHours: number | null;
  resolvedLast30Days: number;
  openIssueTypes: { issueType: string; count: number }[];
}

export interface SupportPagination {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface SupportPage<T> {
  data: T[];
  pagination: SupportPagination;
}

export interface SupportTicketListParams {
  status?: TicketStatus;
  assignedTo?: string;
  issueType?: string;
  search?: string;
  page: number;
  limit: 10 | 20 | 50;
}

interface ApiEnvelope<T> {
  data: T;
}

const SUPPORT_TAG = API_TAGS.Support;

export const supportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSupportStats: builder.query<SupportStats, void>({
      query: () => "/dashboard/support/stats",
      transformResponse: (response: ApiEnvelope<SupportStats>) => response.data,
      providesTags: [{ type: SUPPORT_TAG, id: "STATS" }],
    }),

    getSupportAssignableAdmins: builder.infiniteQuery<
      SupportAssignableAdminPage,
      void,
      string | undefined
    >({
      query: ({ pageParam }) => ({
        url: "/user",
        params: {
          role: "SUB_ADMIN",
          limit: 20,
          cursor: pageParam,
        },
      }),
      infiniteQueryOptions: {
        initialPageParam: undefined,
        getNextPageParam: (lastPage) =>
          lastPage.pagination.hasMore
            ? (lastPage.pagination.nextCursor ?? undefined)
            : undefined,
      },
      providesTags: [{ type: API_TAGS.User, id: "SUPPORT_ASSIGNEES" }],
    }),

    getSupportTickets: builder.query<
      SupportPage<SupportTicket>,
      SupportTicketListParams
    >({
      query: (params) => ({ url: "/support", params }),
      providesTags: (result) => [
        { type: SUPPORT_TAG, id: "LIST" },
        ...(result?.data.map(({ _id }) => ({ type: SUPPORT_TAG, id: _id })) ?? []),
      ],
    }),

    getSupportTicket: builder.query<SupportTicket, string>({
      query: (id) => `/support/${encodeURIComponent(id)}`,
      transformResponse: (response: ApiEnvelope<SupportTicket>) => response.data,
      providesTags: (_result, _error, id) => [{ type: SUPPORT_TAG, id }],
    }),

    assignSupportTicket: builder.mutation<
      SupportTicket,
      { id: string; adminId: string }
    >({
      query: ({ id, adminId }) => ({
        url: `/support/${encodeURIComponent(id)}/assign`,
        method: "PATCH",
        body: { adminId },
      }),
      transformResponse: (response: ApiEnvelope<SupportTicket>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: SUPPORT_TAG, id: "LIST" },
        { type: SUPPORT_TAG, id: "STATS" },
        { type: SUPPORT_TAG, id },
      ],
    }),

    updateSupportTicketStatus: builder.mutation<
      SupportTicket,
      {
        id: string;
        status: "IN_PROGRESS" | "RESOLVED";
        resolutionMessage?: string;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/support/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body,
      }),
      transformResponse: (response: ApiEnvelope<SupportTicket>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: SUPPORT_TAG, id: "LIST" },
        { type: SUPPORT_TAG, id: "STATS" },
        { type: SUPPORT_TAG, id },
      ],
    }),

    getSupportTicketNotes: builder.query<
      SupportPage<SupportNote>,
      { id: string; page: number; limit: number }
    >({
      query: ({ id, ...params }) => ({
        url: `/support/${encodeURIComponent(id)}/notes`,
        params,
      }),
      providesTags: (_result, _error, { id }) => [
        { type: SUPPORT_TAG, id: `notes-${id}` },
      ],
    }),

    addSupportTicketNote: builder.mutation<
      SupportNote,
      { id: string; text: string }
    >({
      query: ({ id, text }) => ({
        url: `/support/${encodeURIComponent(id)}/notes`,
        method: "POST",
        body: { text },
      }),
      transformResponse: (response: ApiEnvelope<SupportNote>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: SUPPORT_TAG, id: `notes-${id}` },
      ],
    }),
  }),
});

export const {
  useGetSupportStatsQuery,
  useGetSupportAssignableAdminsInfiniteQuery,
  useGetSupportTicketsQuery,
  useGetSupportTicketQuery,
  useAssignSupportTicketMutation,
  useUpdateSupportTicketStatusMutation,
  useGetSupportTicketNotesQuery,
  useLazyGetSupportTicketNotesQuery,
  useAddSupportTicketNoteMutation,
} = supportApi;
