import { Provider } from "react-redux";
import type { AppStore } from "@store/index";
import ThemeProvider from "@theme/ThemeProvider";

/** Providers shared by the app entry point and the test renderer. */
const AppProviders = ({ store, children }: { store: AppStore; children: React.ReactNode }) => (
  <Provider store={store}>
    <ThemeProvider>{children}</ThemeProvider>
  </Provider>
);

export default AppProviders;
