/** The notice shown when the in-browser mock API (Service Worker) cannot start. */
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setApiReadiness } from "@api/index";
import ApiStatusNotice from "@components/layout/ApiStatusNotice";
import { renderApp } from "./utils";

const failStart = async () => {
  const failed = Promise.reject(new Error("blocked"));
  await act(async () => {
    setApiReadiness(failed);
    await failed.catch(() => {});
  });
};

describe("demo API status notice", () => {
  it("stays hidden while the API is ready and exposes the status on <html>", async () => {
    await act(async () => setApiReadiness(Promise.resolve()));
    render(<ApiStatusNotice onReload={() => {}} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(document.documentElement.dataset.apiStatus).toBe("ready");
  });

  it("explains the failure and offers a page reload", async () => {
    const reload = vi.fn();
    render(<ApiStatusNotice onReload={reload} />);
    await failStart();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("The demo API could not start in this browser.");
    expect(document.documentElement.dataset.apiStatus).toBe("unavailable");
    await userEvent.click(screen.getByRole("button", { name: "Reload page" }));
    expect(reload).toHaveBeenCalledOnce();
  });

  it("is part of every page, together with the page's own error state", async () => {
    await failStart();
    renderApp("/shop");
    expect(await screen.findByRole("button", { name: "Reload page" })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getAllByText("The demo API could not start in this browser. Try a regular browser window.")).toHaveLength(2)
    );
  });
});
