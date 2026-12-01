import { env } from "./env";

export const APP_CONFIG = {
  name: env.VITE_APP_NAME,
  apiUrl: env.VITE_API_URL,
  enableMockApi: env.VITE_ENABLE_MOCK_API,
  authWithCredentials: env.VITE_AUTH_WITH_CREDENTIALS,
  assetUrl: env.VITE_ASSET_URL,
  version: "1.0.0",
  defaultPageSize: 10,
  pageSizeOptions: [10, 20, 50, 100],
  currency: "USD",
  debounceMs: 300,
} as const;
