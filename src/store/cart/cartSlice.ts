import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { isAppError, purchasableLimit, type TLoading, type TProduct, type TAppError } from "@types";
import actGetProductsByItems from "./act/actGetProductsByItems";

export interface ICartState {
  /** productId -> quantity. The only persisted part of the cart. */
  items: Record<string, number>;
  productsFullInfo: TProduct[];
  loading: TLoading;
  error: TAppError | null;
}

const initialState: ICartState = {
  items: {},
  productsFullInfo: [],
  loading: "idle",
  error: null,
};

const clamp = (value: number, max: number) => Math.min(Math.max(Math.trunc(value), 1), max);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    /** Adds one unit, never exceeding the product's `maxQuantity`. */
    addToCart: (state, action: PayloadAction<{ id: number; maxQuantity: number }>) => {
      const { id, maxQuantity } = action.payload;
      if (maxQuantity < 1) return;
      const current = state.items[id] ?? 0;
      state.items[id] = Math.min(current + 1, maxQuantity);
    },
    cartItemChangeQuantity: (
      state,
      action: PayloadAction<{ id: number; quantity: number; maxQuantity: number }>
    ) => {
      const { id, quantity, maxQuantity } = action.payload;
      if (!(id in state.items) || !Number.isFinite(quantity)) return;
      state.items[id] = clamp(quantity, maxQuantity);
    },
    cartItemRemove: (state, action: PayloadAction<number>) => {
      delete state.items[action.payload];
      state.productsFullInfo = state.productsFullInfo.filter((el) => el.id !== action.payload);
    },
    cleanProductfullInfo: (state) => {
      state.productsFullInfo = [];
      state.loading = "idle";
      state.error = null;
    },
    clearCart: (state) => {
      state.items = {};
      state.productsFullInfo = [];
    },
  },

  extraReducers: (builder) => {
    builder.addCase(actGetProductsByItems.pending, (state) => {
      state.loading = "pending";
      state.error = null;
    });
    builder.addCase(actGetProductsByItems.fulfilled, (state, action) => {
      state.loading = "succeeded";
      // Reconcile persisted quantities with the current catalog: drop products
      // that no longer exist or became unavailable, clamp the rest to the limit.
      const known = new Map(action.payload.map((p) => [String(p.id), p]));
      for (const id of Object.keys(state.items)) {
        const product = known.get(id);
        const limit = product ? purchasableLimit(product) : 0;
        if (limit < 1) delete state.items[id];
        else state.items[id] = clamp(state.items[id], limit);
      }
      state.productsFullInfo = action.payload.filter((p) => String(p.id) in state.items);
    });
    builder.addCase(actGetProductsByItems.rejected, (state, action) => {
      if (action.meta.aborted) return;
      state.loading = "failed";
      state.error = isAppError(action.payload) ? action.payload : { code: "UNKNOWN", message: "Could not load your cart." };
    });
  },
});

export { actGetProductsByItems };
export const {
  addToCart,
  cartItemChangeQuantity,
  cartItemRemove,
  cleanProductfullInfo,
  clearCart,
} = cartSlice.actions;
export default cartSlice.reducer;
