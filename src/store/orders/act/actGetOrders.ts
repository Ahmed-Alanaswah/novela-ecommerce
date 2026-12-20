import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "@store/index";
import { ordersApi, toAppError } from "@api/index";

const actGetOrders = createAsyncThunk(
  "orders/actGetOrders",
  async (_, { rejectWithValue, signal }) => {
    try {
      // The API derives the user from the session token; no userId is sent.
      return await ordersApi.list({ signal });
    } catch (error) {
      return rejectWithValue(toAppError(error));
    }
  },
  { condition: (_, { getState }) => Boolean((getState() as RootState).auth.accessToken) }
);

export default actGetOrders;
