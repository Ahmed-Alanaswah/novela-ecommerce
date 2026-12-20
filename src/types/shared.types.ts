export type TLoading = "idle" | "pending" | "succeeded" | "failed";

/** Supported UI languages. */
export type Locale = "en" | "ar";

/** Text the API returns in every supported language; the UI picks one. */
export type LocalizedText = Record<Locale, string>;

/** A serializable error kept in Redux; rendered through i18n by its `code`. */
export type TAppError = { code: string; message: string };
