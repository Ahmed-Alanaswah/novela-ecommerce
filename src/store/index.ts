import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage";
import { configureApiClient } from "@api/client";
import categories from "./catogories/catogeriesSlice";
import products from "./products/productsSlice";
import cart from "./cart/cartSlice";
import wishlist from "./wishlist/wishlistSlice";
import auth, { sessionExpired } from "./auth/authSlice";
import orders from "./orders/ordersSlice";

/**
 * Only the cart's product ids and quantities are persisted. Authentication is
 * deliberately memory-only, so no token or profile data reaches localStorage.
 */
const cartPersistConfig = {
  key: "novela:cart",
  version: 1,
  storage,
  whitelist: ["items"],
};

export const rootReducer = combineReducers({
  auth,
  categories,
  products,
  orders,
  cart: persistReducer(cartPersistConfig, cart),
  wishlist,
});

export type RootState = ReturnType<typeof rootReducer>;

/** Keys written by earlier versions of the app; `persist:root` contained the JWT. */
const LEGACY_PERSIST_KEYS = ["persist:root", "persist:auth", "persist:cart"];

export const purgeLegacyPersistedState = (target: Pick<Storage, "removeItem"> = localStorage) => {
  for (const key of LEGACY_PERSIST_KEYS) target.removeItem(key);
};

export const setupStore = (preloadedState?: Partial<RootState>) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: preloadedState as RootState | undefined,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }),
  });

  // Wire the API client to this store without the client importing the store.
  configureApiClient({
    getAccessToken: () => store.getState().auth.accessToken,
    // Both SESSION_EXPIRED and UNAUTHORIZED mean the token is no longer usable.
    onUnauthorized: () => {
      if (store.getState().auth.accessToken) store.dispatch(sessionExpired());
    },
  });

  return store;
};

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore["dispatch"];
