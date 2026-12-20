export { apiClient, configureApiClient, setApiReadiness, getApiStatus, subscribeApiStatus, type ApiStatus } from "./client";
export {
  normalizeApiError,
  toErrorMessage,
  toAppError,
  type NormalizedApiError,
} from "./errors";
export { catalogApi, authApi, wishlistApi, ordersApi, demoApi } from "./endpoints";
export type * from "./contracts";
