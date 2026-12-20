import { createSlice } from "@reduxjs/toolkit";
import actLikeToggle from "./act/actLikeToggle";
import actGetWishlist from "./act/actGetWishlist";
import { authLogout, sessionExpired } from "@store/auth/authSlice";
import { isAppError, type TLoading, type TProduct, type TAppError } from "@types";

export interface IWishlistState {
  itemsId: number[];
  pendingIds: number[];
  error: TAppError | null;
  productsFullInfo: TProduct[];
  loading: TLoading;
}

const initialState: IWishlistState = {
  itemsId: [],
  pendingIds: [],
  error: null,
  productsFullInfo: [],
  loading: "idle",
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    cleanWishListProductFullInfo: (state) => {
      state.productsFullInfo = [];
      state.loading = "idle";
    },
  },
  extraReducers: (builder) => {
    builder.addCase(actLikeToggle.pending, (state, action) => {
      state.error = null;
      state.pendingIds.push(action.meta.arg);
    });
    builder.addCase(actLikeToggle.fulfilled, (state, action) => {
      const { id, productIds, type } = action.payload;
      state.pendingIds = state.pendingIds.filter((p) => p !== id);
      // The server response is the source of truth, so the list stays duplicate-free.
      state.itemsId = productIds;
      if (type === "remove") {
        state.productsFullInfo = state.productsFullInfo.filter((el) => el.id !== id);
      }
    });
    builder.addCase(actLikeToggle.rejected, (state, action) => {
      state.pendingIds = state.pendingIds.filter((p) => p !== action.meta.arg);
      if (action.meta.condition) return;
      state.error = isAppError(action.payload) ? action.payload : { code: "UNKNOWN", message: "Could not update your wishlist." };
    });

    builder.addCase(actGetWishlist.pending, (state, action) => {
      if (action.meta.arg === "productsFullInfo") state.loading = "pending";
      state.error = null;
    });
    builder.addCase(actGetWishlist.fulfilled, (state, action) => {
      if (action.payload.dataType === "productsFullInfo") {
        state.loading = "succeeded";
        state.productsFullInfo = action.payload.products;
        state.itemsId = action.payload.products.map((p) => p.id);
      } else {
        state.itemsId = action.payload.productIds;
      }
    });
    builder.addCase(actGetWishlist.rejected, (state, action) => {
      if (action.meta.aborted || action.meta.condition) return;
      if (action.meta.arg === "productsFullInfo") state.loading = "failed";
      state.error = isAppError(action.payload) ? action.payload : { code: "UNKNOWN", message: "Could not load your wishlist." };
    });

    const reset = () => initialState;
    builder.addCase(authLogout, reset);
    builder.addCase(sessionExpired, reset);
  },
});

export const { cleanWishListProductFullInfo } = wishlistSlice.actions;
export { actLikeToggle, actGetWishlist };
export default wishlistSlice.reducer;
