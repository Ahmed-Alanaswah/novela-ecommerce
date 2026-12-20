import type { LocalizedText } from "./shared.types";

export interface ICategory {
  id: number;
  prefix: string;
  title: LocalizedText;
  /** One-line editorial description used on collection tiles. */
  tagline: LocalizedText;
  img: string;
}
