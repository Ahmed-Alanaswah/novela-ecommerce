/* Synthetic demo accounts, kept apart from the seed so the login page can import them cheaply. */
/**
 * Public demo accounts. Their passwords are intentionally public (the login page
 * offers one-click demo sign-in) because this is a client-side simulation — NOT a
 * place for real credentials. Only SHA-256 digests are stored in the mock DB.
 * Two accounts exist so the separation of orders and wishlists can be shown.
 */
export const DEMO_ACCOUNT = {
  email: "demo@novela.test",
  password: "novela-demo-2026",
} as const;

export const SAMPLE_ACCOUNT = {
  email: "sample@novela.test",
  password: "Sample!2920c0",
} as const;

export const DEMO_ACCOUNTS = [
  { ...DEMO_ACCOUNT, name: "Demo Shopper" },
  { ...SAMPLE_ACCOUNT, name: "Sample Customer" },
] as const;
