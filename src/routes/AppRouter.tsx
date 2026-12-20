import { createBrowserRouter, RouterProvider } from "react-router";
import { routes } from "./routes";

// Honour Vite's `base` so the app also works when hosted under a sub-path
// (e.g. https://example.github.io/novela/). With the default base this is "/".
const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

const router = createBrowserRouter(routes, { basename });

const AppRouter = () => <RouterProvider router={router} />;

export default AppRouter;
