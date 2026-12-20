import { createAsyncThunk } from "@reduxjs/toolkit";
import { authApi, toAppError, type RegisterRequest } from "@api/index";

const actAuthRegister = createAsyncThunk(
  "auth/actAuthRegister",
  async (formData: RegisterRequest, { rejectWithValue }) => {
    try {
      return await authApi.register(formData);
    } catch (error) {
      return rejectWithValue(toAppError(error));
    }
  }
);

export default actAuthRegister;
