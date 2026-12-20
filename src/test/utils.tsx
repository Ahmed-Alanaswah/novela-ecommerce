import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { routes } from "@routes/routes";
import AppProviders from "../app/AppProviders";
import { setupStore, type AppStore, type RootState } from "@store/index";
import { actAuthLogin } from "@store/auth/authSlice";
import { DEMO_ACCOUNT } from "@mocks/data/seed";
import type { ICartState } from "@store/cart/cartSlice";

/** Renders the real route tree with a fresh store, the app providers and the shared MSW handlers. */
export const renderApp = (
  path = "/",
  options: { preloadedState?: Partial<RootState>; store?: AppStore } = {}
) => {
  const store = options.store ?? setupStore(options.preloadedState);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const user = userEvent.setup();
  const view = render(
    <AppProviders store={store}>
      <RouterProvider router={router} />
    </AppProviders>
  );
  return { ...view, store, router, user };
};

/** Builds a preloaded (persist-compatible) cart slice. */
export const cartState = (items: Record<string, number>): RootState["cart"] => ({
  items,
  productsFullInfo: [],
  loading: "idle",
  error: null,
  _persist: { version: 1, rehydrated: true },
}) as ICartState & RootState["cart"];

/** Logs in through the real mock API and returns the access token. */
export const loginAsDemo = async (store: AppStore) => {
  const result = await store.dispatch(
    actAuthLogin({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password })
  );
  if (!actAuthLogin.fulfilled.match(result)) throw new Error("demo login failed");
  return result.payload.accessToken;
};
