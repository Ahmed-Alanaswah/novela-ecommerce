import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@store/index";
import type { TCartLine } from "@types";
import { fromCents, lineTotalCents } from "@utils/money";

const selectCartItems = (state: RootState) => state.cart.items;
const selectCartProducts = (state: RootState) => state.cart.productsFullInfo;

export const totalQuantitySelector = createSelector([selectCartItems], (items) =>
  Object.values(items).reduce((total, quantity) => total + quantity, 0)
);

export const selectCartLines = createSelector(
  [selectCartProducts, selectCartItems],
  (products, items): TCartLine[] =>
    products
      .filter((product) => items[product.id] !== undefined)
      .map((product) => ({ ...product, quantity: items[product.id] }))
);

/** Display-only estimate. The order total is always recalculated by the API. */
export const selectCartSubtotal = createSelector([selectCartLines], (lines) =>
  fromCents(lines.reduce((sum, line) => sum + lineTotalCents(line.price, line.quantity), 0))
);
