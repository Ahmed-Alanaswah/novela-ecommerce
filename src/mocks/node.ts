import { setupServer } from "msw/node";
import { handlers } from "./handlers";

/** Used by Vitest: the very same handlers as the browser worker. */
export const server = setupServer(...handlers);
