import type { LocalizedText } from "./shared.types";

export type TAvailability = "in_stock" | "low_stock" | "out_of_stock";

/** Catalog product as returned by the API. Prices are in USD. */
export type TProduct = {
  id: number;
  title: LocalizedText;
  description: LocalizedText;
  categoryPrefix: string;
  img: string;
  price: number;
  /** Maximum quantity a single customer may buy (enforced in UI, state and mock API). */
  maxQuantity: number;
  availability: TAvailability;
  isNew: boolean;
  featured: boolean;
  /** ISO date the product was added to the catalog (used by "newest" sorting). */
  addedAt: string;
};

export type TProductSort = "featured" | "newest" | "price-asc" | "price-desc";

/** Query accepted by `GET /products` (all fields optional, combined with AND). */
export type TProductQuery = {
  category?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: TProductSort;
  featured?: boolean;
  isNew?: boolean;
  limit?: number;
};

/** A cart line: catalog product plus the quantity held in the cart. */
export type TCartLine = TProduct & { quantity: number };

/** How many units the customer may still add (0 when unavailable). */
export const purchasableLimit = (product: Pick<TProduct, "maxQuantity" | "availability">) =>
  product.availability === "out_of_stock" ? 0 : product.maxQuantity;
