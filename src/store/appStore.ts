import { persistStore } from "redux-persist";
import { purgeLegacyPersistedState, setupStore } from "./index";

// Remove state written by earlier versions (it contained an access token).
purgeLegacyPersistedState();

export const store = setupStore();
export const persistor = persistStore(store);
