import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "@store/index";
import { catalogApi, toAppError } from "@api/index";

/** Loaded once per session: skipped while a request is running or after success. */
const actGetCategories = createAsyncThunk(
  "categories/getCategories",
  async (_, { rejectWithValue, signal }) => {
    try {
      return await catalogApi.getCategories({ signal });
    } catch (error) {
      return rejectWithValue(toAppError(error));
    }
  },
  {
    condition: (_, { getState }) => {
      const { loading } = (getState() as RootState).categories;
      return loading !== "pending" && loading !== "succeeded";
    },
  }
);

export default actGetCategories;
