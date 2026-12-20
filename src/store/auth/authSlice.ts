import { createSlice } from "@reduxjs/toolkit";
import { isAppError, type TLoading, type TUser, type TAppError } from "@types";
import actAuthRegister from "./act/actAuthRegister";
import actAuthLogin from "./act/actAuthLogin";

/**
 * Authentication state lives in memory only (never persisted): the access token
 * and profile disappear on reload, together with the in-memory mock session.
 */
export interface IAuthState {
  accessToken: string | null;
  expiresAt: string | null;
  user: TUser | null;
  loading: TLoading;
  error: TAppError | null;
  /** Why the user was signed out involuntarily, shown on the login page. */
  sessionNotice: "session_expired" | null;
}

const initialState: IAuthState = {
  accessToken: null,
  expiresAt: null,
  user: null,
  loading: "idle",
  error: null,
  sessionNotice: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    resetAuthError: (state) => {
      state.error = null;
      state.loading = "idle";
    },
    authLogout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.expiresAt = null;
      state.sessionNotice = null;
    },
    sessionExpired: (state) => {
      state.user = null;
      state.accessToken = null;
      state.expiresAt = null;
      state.sessionNotice = "session_expired";
    },
  },
  extraReducers: (builder) => {
    builder.addCase(actAuthRegister.pending, (state) => {
      state.loading = "pending";
      state.error = null;
    });
    builder.addCase(actAuthRegister.fulfilled, (state) => {
      state.loading = "succeeded";
    });
    builder.addCase(actAuthRegister.rejected, (state, action) => {
      state.loading = "failed";
      state.error = isAppError(action.payload) ? action.payload : { code: "UNKNOWN", message: "Registration failed." };
    });

    builder.addCase(actAuthLogin.pending, (state) => {
      state.loading = "pending";
      state.error = null;
    });
    builder.addCase(actAuthLogin.fulfilled, (state, action) => {
      state.loading = "succeeded";
      state.accessToken = action.payload.accessToken;
      state.expiresAt = action.payload.expiresAt;
      state.user = action.payload.user;
      state.sessionNotice = null;
    });
    builder.addCase(actAuthLogin.rejected, (state, action) => {
      state.loading = "failed";
      state.error = isAppError(action.payload) ? action.payload : { code: "UNKNOWN", message: "Login failed." };
    });
  },
});

export const { resetAuthError, authLogout, sessionExpired } = authSlice.actions;
export { actAuthRegister, actAuthLogin };
export default authSlice.reducer;
