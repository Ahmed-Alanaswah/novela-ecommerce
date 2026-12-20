import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "@store/index";
import { ordersApi, toAppError } from "@api/index";

/** Sends product ids and quantities only; the API prices the order. */
const actPlaceOrder = createAsyncThunk(
  "orders/actPlaceOrder",
  async (_, { rejectWithValue, getState }) => {
    const { cart } = getState() as RootState;
    const items = Object.entries(cart.items).map(([productId, quantity]) => ({
      productId: Number(productId),
      quantity,
    }));
    try {
      return await ordersApi.place({ items });
    } catch (error) {
      return rejectWithValue(toAppError(error));
    }
  },
  { condition: (_, { getState }) => Boolean((getState() as RootState).auth.accessToken) }
);

export default actPlaceOrder;
