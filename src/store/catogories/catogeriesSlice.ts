import { createSlice } from "@reduxjs/toolkit";
import actGetCategories from "./act/actGetCategories";
import { TLoading, ICategory, isAppError, type TAppError } from "@types";
export interface ICategoriesState {
  records: ICategory[];
  loading: TLoading;
  error: TAppError | null;
}

const initialState: ICategoriesState = {
  records: [],
  loading: "idle",
  error: null,
};

const CategorieSlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    cleanCateoriesRecords: (state) => {
      state.records = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(actGetCategories.pending, (state) => {
      state.loading = "pending";
      state.error = null;
    });
    builder.addCase(actGetCategories.fulfilled, (state, action) => {
      state.loading = "succeeded";
      state.records = action.payload;
    });
    builder.addCase(actGetCategories.rejected, (state, action) => {
      if (action.meta.condition) return;
      state.loading = "failed";
      state.error = isAppError(action.payload) ? action.payload : { code: "UNKNOWN", message: "Something went wrong." };
    });
  },
});
export const { cleanCateoriesRecords } = CategorieSlice.actions;
export { actGetCategories };
export default CategorieSlice.reducer;
