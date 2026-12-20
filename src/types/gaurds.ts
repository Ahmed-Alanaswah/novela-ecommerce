import type { TAppError } from "./shared.types";

export const isString = (value: unknown): value is string => typeof value === "string";

export const isAppError = (value: unknown): value is TAppError =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as TAppError).code === "string" &&
  typeof (value as TAppError).message === "string";
