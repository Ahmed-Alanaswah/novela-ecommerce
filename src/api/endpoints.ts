import type { GenericAbortSignal } from "axios";
import { apiClient } from "./client";
import type {
  CategoriesResponse,
  EmailAvailabilityResponse,
  LoginRequest,
  LoginResponse,
  OrderResponse,
  OrdersResponse,
  PlaceOrderRequest,
  ProductResponse,
  ProductsResponse,
  RegisterRequest,
  RegisterResponse,
  WishlistResponse,
} from "./contracts";

import type { TProductQuery } from "@types";

type Opts = { signal?: GenericAbortSignal };

export const catalogApi = {
  getCategories: async ({ signal }: Opts = {}) =>
    (await apiClient.get<CategoriesResponse>("/categories", { signal })).data,

  /** Search, filter and sort the catalog (`GET /products`). */
  getProducts: async (query: TProductQuery = {}, { signal }: Opts = {}) =>
    (await apiClient.get<ProductsResponse>("/products", { params: query, signal })).data,

  getProductsByCategory: async (prefix: string, opts: Opts = {}) =>
    catalogApi.getProducts({ category: prefix }, opts),

  getProduct: async (id: number, { signal }: Opts = {}) =>
    (await apiClient.get<ProductResponse>(`/products/${id}`, { signal })).data,

  getRelatedProducts: async (id: number, { signal }: Opts = {}) =>
    (await apiClient.get<ProductsResponse>(`/products/${id}/related`, { signal })).data,

  /** Never called with an empty list — that would be a programming error. */
  getProductsByIds: async (ids: number[], { signal }: Opts = {}) => {
    if (ids.length === 0) return [];
    return (
      await apiClient.get<ProductsResponse>("/products", {
        params: { ids: ids.join(",") },
        signal,
      })
    ).data;
  },
};

export const authApi = {
  login: async (body: LoginRequest) =>
    (await apiClient.post<LoginResponse>("/auth/login", body)).data,
  register: async (body: RegisterRequest) =>
    (await apiClient.post<RegisterResponse>("/auth/register", body)).data,
  logout: async () => {
    await apiClient.post("/auth/logout");
  },
  checkEmailAvailability: async (email: string) =>
    (
      await apiClient.post<EmailAvailabilityResponse>("/auth/email-availability", {
        email,
      })
    ).data,
};

export const wishlistApi = {
  getIds: async ({ signal }: Opts = {}) =>
    (await apiClient.get<WishlistResponse>("/wishlist", { signal })).data,
  getProducts: async ({ signal }: Opts = {}) =>
    (await apiClient.get<ProductsResponse>("/wishlist/products", { signal })).data,
  /** Idempotent: adding an already-liked product is a no-op. */
  add: async (productId: number) =>
    (await apiClient.put<WishlistResponse>(`/wishlist/${productId}`)).data,
  /** Idempotent: removing a product that is not liked is a no-op. */
  remove: async (productId: number) =>
    (await apiClient.delete<WishlistResponse>(`/wishlist/${productId}`)).data,
};

export const ordersApi = {
  list: async ({ signal }: Opts = {}) =>
    (await apiClient.get<OrdersResponse>("/orders", { signal })).data,
  getById: async (id: number, { signal }: Opts = {}) =>
    (await apiClient.get<OrderResponse>(`/orders/${id}`, { signal })).data,
  place: async (body: PlaceOrderRequest) =>
    (await apiClient.post<OrderResponse>("/orders", body)).data,
};

export const demoApi = {
  /** Restores the synthetic seed data and ends every mock session. */
  reset: async () => {
    await apiClient.post("/demo/reset");
  },
};
