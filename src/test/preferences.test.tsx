/** Theme, language/RTL and responsive navigation. */
import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import { THEME_STORAGE_KEY } from "@theme/theme";
import { LANGUAGE_STORAGE_KEY } from "@i18n/index";
import { renderApp } from "./utils";

describe("theme switcher", () => {
  it("switches to dark, persists it, and returns to the system theme", async () => {
    const { user } = renderApp("/about");
    await user.click(await screen.findByRole("button", { name: /^Theme:/ }));
    await user.click(await screen.findByRole("menuitemradio", { name: "Dark" }));

    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    await user.click(screen.getByRole("button", { name: "Theme: Dark" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "System" }));
    // The test environment reports a light system preference.
    await waitFor(() => expect(document.documentElement).not.toHaveClass("dark"));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("system");
  });

  it("restores a saved preference", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    renderApp("/about");
    await screen.findByRole("heading", { level: 1 });
    expect(document.documentElement).toHaveClass("dark");
  });
});

describe("language switcher", () => {
  it("switches the whole interface to Arabic, right-to-left", async () => {
    const { user } = renderApp("/");
    await screen.findByRole("heading", { level: 1, name: "Quiet pieces, made to be lived in." });
    await user.click(screen.getByRole("button", { name: /^Language:/ }));
    await user.click(await screen.findByRole("menuitemradio", { name: "العربية" }));

    expect(document.documentElement).toHaveAttribute("lang", "ar");
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("ar");
    expect(await screen.findByRole("heading", { level: 1, name: "قطع هادئة، صُنعت لتُعاش." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "المتجر" })).toBeInTheDocument();
    // Catalog data follows the language too.
    expect(await screen.findByText("فستان كتّان ملفوف")).toBeInTheDocument();
    // The brand stays Latin and left-to-right inside Arabic text.
    expect(screen.getAllByText("NOVELA")[0].closest("[lang=en]")).toHaveAttribute("dir", "ltr");
  });
});

describe("responsive navigation", () => {
  it("opens the mobile menu, navigates and closes it", async () => {
    const { user, router } = renderApp("/");
    await user.click(await screen.findByRole("button", { name: "Open menu" }));
    const drawer = await screen.findByRole("dialog");
    expect(within(drawer).getByRole("searchbox")).toBeInTheDocument();
    expect(within(drawer).getByRole("group", { name: "Language" })).toBeInTheDocument();

    await user.click(within(drawer).getByRole("link", { name: "Categories" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/categories"));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("switches language from the mobile menu", async () => {
    const { user } = renderApp("/");
    await user.click(await screen.findByRole("button", { name: "Open menu" }));
    const drawer = await screen.findByRole("dialog");
    await user.click(within(drawer).getByRole("button", { name: "العربية" }));
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(within(drawer).getByRole("button", { name: "العربية" })).toHaveAttribute("aria-pressed", "true");
  });

  it("offers a skip link to the main content", async () => {
    renderApp("/about");
    const skip = await screen.findByRole("link", { name: "Skip to main content" });
    expect(skip).toHaveAttribute("href", "#main");
    expect(document.getElementById("main")?.tagName).toBe("MAIN");
  });

  it("leaves focus alone on first load, then moves it to the new page and announces it", async () => {
    const { user } = renderApp("/about");
    await screen.findByRole("heading", { level: 1 });
    expect(document.activeElement).toBe(document.body);

    const nav = screen.getByRole("navigation", { name: "Main" });
    await user.click(within(nav).getByRole("link", { name: "Categories" }));
    await screen.findByRole("heading", { level: 1, name: "Categories" });
    expect(document.activeElement).toBe(document.getElementById("main"));
    await waitFor(() => expect(screen.getByTestId("route-announcer")).toHaveTextContent("Categories · NOVELA"));
  });
});
