import type { LocalizedText } from "./shared.types";

/** Immutable snapshot of a purchased product, priced by the (mock) server. */
export type TOrderItem = {
  productId: number;
  title: LocalizedText;
  img: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type TOrder = {
  id: number;
  items: TOrderItem[];
  /** Server-calculated subtotal in USD. */
  subtotal: number;
  currency: "USD";
  createdAt: string;
};
