import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "@store/index";
import { catalogApi, toAppError } from "@api/index";

const actGetProductsByItems = createAsyncThunk(
  "cart/actGetProductsByItems",
  async (_, { rejectWithValue, getState, signal }) => {
    const { cart } = getState() as RootState;
    const ids = Object.keys(cart.items).map(Number);
    // An empty cart needs no request at all (previously this fetched the whole catalog).
    if (ids.length === 0) return [];
    try {
      return await catalogApi.getProductsByIds(ids, { signal });
    } catch (error) {
      return rejectWithValue(toAppError(error));
    }
  }
);

export default actGetProductsByItems;
