import { createAsyncThunk } from "@reduxjs/toolkit";
import { authApi } from "@api/index";
import { authLogout } from "../authSlice";

/**
 * Invalidates the mock session (best effort) and always clears local auth state,
 * even when the API call fails — the user asked to log out.
 */
const actAuthLogout = createAsyncThunk("auth/actAuthLogout", async (_, { dispatch }) => {
  try {
    await authApi.logout();
  } catch {
    // ignore: local logout must not depend on the network
  } finally {
    dispatch(authLogout());
  }
});

export default actAuthLogout;
