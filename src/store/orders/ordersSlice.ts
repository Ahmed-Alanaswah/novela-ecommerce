import { createSlice } from "@reduxjs/toolkit";
import { isAppError, type TLoading, type TOrder, type TAppError } from "@types";
import { authLogout, sessionExpired } from "@store/auth/authSlice";
import actPlaceOrder from "./act/actPlaceOrder";
import actGetOrders from "./act/actGetOrders";

/** Listing and placing orders are independent operations with independent status. */
export interface IOrdersState {
  list: { records: TOrder[]; loading: TLoading; error: TAppError | null };
  placement: { loading: TLoading; error: TAppError | null; lastOrder: TOrder | null };
}

const initialState: IOrdersState = {
  list: { records: [], loading: "idle", error: null },
  placement: { loading: "idle", error: null, lastOrder: null },
};

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    resetOrderPlacement: (state) => {
      state.placement = initialState.placement;
    },
    cleanOrdersList: (state) => {
      state.list = initialState.list;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(actPlaceOrder.pending, (state) => {
      state.placement.loading = "pending";
      state.placement.error = null;
    });
    builder.addCase(actPlaceOrder.fulfilled, (state, action) => {
      state.placement.loading = "succeeded";
      state.placement.lastOrder = action.payload;
    });
    builder.addCase(actPlaceOrder.rejected, (state, action) => {
      state.placement.loading = "failed";
      state.placement.error = isAppError(action.payload) ? action.payload : { code: "UNKNOWN", message: "Could not place your order." };
    });

    builder.addCase(actGetOrders.pending, (state) => {
      state.list.loading = "pending";
      state.list.error = null;
    });
    builder.addCase(actGetOrders.fulfilled, (state, action) => {
      state.list.loading = "succeeded";
      state.list.records = action.payload;
    });
    builder.addCase(actGetOrders.rejected, (state, action) => {
      if (action.meta.aborted) return;
      state.list.loading = "failed";
      state.list.error = isAppError(action.payload) ? action.payload : { code: "UNKNOWN", message: "Could not load your orders." };
    });

    const reset = () => initialState;
    builder.addCase(authLogout, reset);
    builder.addCase(sessionExpired, reset);
  },
});

export { actPlaceOrder, actGetOrders };
export const { resetOrderPlacement, cleanOrdersList } = ordersSlice.actions;
export default ordersSlice.reducer;
