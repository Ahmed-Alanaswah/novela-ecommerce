import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "@store/index";
import { toAppError, wishlistApi } from "@api/index";

type TDataType = "productsFullInfo" | "productsIds";

const actGetWishlist = createAsyncThunk(
  "wishlist/actGetWishlist",
  async (dataType: TDataType, { rejectWithValue, signal }) => {
    try {
      if (dataType === "productsIds") {
        const { productIds } = await wishlistApi.getIds({ signal });
        return { dataType, productIds } as const;
      }
      const products = await wishlistApi.getProducts({ signal });
      return { dataType, products } as const;
    } catch (error) {
      return rejectWithValue(toAppError(error));
    }
  },
  {
    // Never call the API without a session (previously sent `userId=undefined`).
    condition: (_, { getState }) => Boolean((getState() as RootState).auth.accessToken),
  }
);

export default actGetWishlist;
