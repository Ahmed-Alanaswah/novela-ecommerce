/**
 * Request/response contracts shared by the API client and the MSW mock backend.
 * Keeping them in one place makes the mock a faithful stand-in for a real API.
 */
import type { ICategory, TOrder, TProduct, TUser } from "@types";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "INVALID_CREDENTIALS"
  | "EMAIL_TAKEN"
  | "UNAUTHORIZED"
  | "SESSION_EXPIRED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CATEGORY_NOT_FOUND"
  | "PRODUCT_NOT_FOUND"
  | "PRODUCT_UNAVAILABLE"
  | "ORDER_NOT_FOUND"
  | "EMPTY_ORDER"
  | "INVALID_QUANTITY"
  | "QUANTITY_EXCEEDS_LIMIT"
  | "INTERNAL_ERROR";

/** Every non-2xx response body has this shape. */
export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: Record<string, string>;
  };
};

export type LoginRequest = { email: string; password: string };
export type LoginResponse = {
  accessToken: string;
  /** ISO timestamp after which the mock session is rejected with SESSION_EXPIRED. */
  expiresAt: string;
  user: TUser;
};

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};
export type RegisterResponse = { user: TUser };

export type EmailAvailabilityRequest = { email: string };
export type EmailAvailabilityResponse = { available: boolean };

export type CategoriesResponse = ICategory[];
export type ProductsResponse = TProduct[];
export type ProductResponse = TProduct;

export type WishlistResponse = { productIds: number[] };

/** Clients send only product ids and quantities — never prices. */
export type PlaceOrderRequest = {
  items: { productId: number; quantity: number }[];
};
export type OrderResponse = TOrder;
export type OrdersResponse = TOrder[];
