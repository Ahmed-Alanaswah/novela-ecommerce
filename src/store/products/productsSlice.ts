import { createSlice } from "@reduxjs/toolkit";
import { isAppError, type TAppError, type TLoading, type TProduct } from "@types";
import actGetProducts from "./act/actGetProducts";

export interface IProductsState {
  records: TProduct[];
  loading: TLoading;
  error: TAppError | null;
}

const initialState: IProductsState = {
  records: [],
  loading: "idle",
  error: null,
};

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    cleanUpProductRecords: (state) => {
      state.records = [];
      state.loading = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(actGetProducts.pending, (state) => {
      state.loading = "pending";
      state.error = null;
    });
    builder.addCase(actGetProducts.fulfilled, (state, action) => {
      state.loading = "succeeded";
      state.records = action.payload;
    });
    builder.addCase(actGetProducts.rejected, (state, action) => {
      // A newer query aborted this one; its own result will follow.
      if (action.meta.aborted) return;
      state.loading = "failed";
      state.records = [];
      state.error = isAppError(action.payload)
        ? action.payload
        : { code: "UNKNOWN", message: "Something went wrong." };
    });
  },
});

export const { cleanUpProductRecords } = productsSlice.actions;
export { actGetProducts };
export default productsSlice.reducer;
