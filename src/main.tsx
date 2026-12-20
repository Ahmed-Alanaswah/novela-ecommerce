import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { PersistGate } from "redux-persist/integration/react";
import AppRouter from "@routes/AppRouter";
import AppProviders from "./app/AppProviders";
import { env } from "@config/env";
import { setApiReadiness } from "@api/index";
import { initI18n } from "@i18n/index";
import { store, persistor } from "@store/appStore";

import "@styles/globals.css";

initI18n();

/**
 * The UI renders immediately; API requests wait for the in-browser mock API
 * (MSW). If its Service Worker cannot start, requests fail locally with
 * MOCK_API_UNAVAILABLE and are never sent to a real server.
 */
const MOCK_START_TIMEOUT_MS = 15_000;

if (env.enableMocks) {
  const start = import("./mocks/browser").then(({ startMockWorker }) => startMockWorker());
  // Never wait forever: a worker that neither starts nor fails counts as unavailable.
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("Timed out starting the mock API")), MOCK_START_TIMEOUT_MS)
  );
  setApiReadiness(
    Promise.race([start, timeout]).catch((error: unknown) => {
      console.error("[demo] The mock API could not start.", error);
      throw error;
    })
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProviders store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppRouter />
      </PersistGate>
    </AppProviders>
  </StrictMode>
);
