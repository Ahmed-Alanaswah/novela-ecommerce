import { createAsyncThunk } from "@reduxjs/toolkit";
import { catalogApi, toAppError } from "@api/index";
import type { TProductQuery } from "@types";

/** Loads a catalog listing (category, search, price filter and sort). */
const actGetProducts = createAsyncThunk(
  "products/getProducts",
  async (query: TProductQuery, { rejectWithValue, signal }) => {
    try {
      return await catalogApi.getProducts(query, { signal });
    } catch (error) {
      return rejectWithValue(toAppError(error));
    }
  }
);

export default actGetProducts;
