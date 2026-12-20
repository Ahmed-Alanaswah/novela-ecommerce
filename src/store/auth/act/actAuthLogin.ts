import { createAsyncThunk } from "@reduxjs/toolkit";
import { authApi, toAppError, type LoginRequest } from "@api/index";

const actAuthLogin = createAsyncThunk(
  "auth/actAuthLogin",
  async (formData: LoginRequest, { rejectWithValue }) => {
    try {
      return await authApi.login(formData);
    } catch (error) {
      return rejectWithValue(toAppError(error));
    }
  }
);

export default actAuthLogin;
