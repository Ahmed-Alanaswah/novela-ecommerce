import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "@store/index";
import { toAppError, wishlistApi } from "@api/index";

/**
 * Uses idempotent PUT/DELETE endpoints, and refuses to start a second toggle for
 * the same product while one is in flight — the old check-then-create flow could
 * insert duplicate wishlist rows on double clicks.
 */
const actLikeToggle = createAsyncThunk(
  "wishlist/actLikeToggle",
  async (id: number, { rejectWithValue, getState }) => {
    const { wishlist } = getState() as RootState;
    const shouldRemove = wishlist.itemsId.includes(id);
    try {
      const { productIds } = shouldRemove
        ? await wishlistApi.remove(id)
        : await wishlistApi.add(id);
      return { id, productIds, type: shouldRemove ? "remove" : "add" } as const;
    } catch (error) {
      return rejectWithValue(toAppError(error));
    }
  },
  {
    condition: (id, { getState }) => {
      const { auth, wishlist } = getState() as RootState;
      return Boolean(auth.accessToken) && !wishlist.pendingIds.includes(id);
    },
  }
);

export default actLikeToggle;
