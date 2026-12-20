import { describe, expect, it } from "vitest";
import { setupStore } from "@store/index";
import { selectCartLines, selectCartSubtotal } from "@store/cart/selectors";
import { cartState } from "@test/utils";
import { requestLog } from "@test/requestLog";
import reducer, {
  actGetProductsByItems,
  addToCart,
  cartItemChangeQuantity,
} from "./cartSlice";

const empty = reducer(undefined, { type: "init" });

describe("cart quantity limits (C6)", () => {
  it("never adds beyond maxQuantity", () => {
    let state = empty;
    for (let i = 0; i < 6; i++) state = reducer(state, addToCart({ id: 101, maxQuantity: 4 }));
    expect(state.items[101]).toBe(4);
  });

  it("clamps manual quantity changes to 1..maxQuantity", () => {
    let state = reducer(empty, addToCart({ id: 101, maxQuantity: 3 }));
    state = reducer(state, cartItemChangeQuantity({ id: 101, quantity: 99, maxQuantity: 3 }));
    expect(state.items[101]).toBe(3);
    state = reducer(state, cartItemChangeQuantity({ id: 101, quantity: 0, maxQuantity: 3 }));
    expect(state.items[101]).toBe(1);
  });

  it("reconciles a persisted cart with the catalog: clamps and drops unknown ids", async () => {
    // 202 has maxQuantity 3; 999 does not exist in the catalog.
    const store = setupStore({ cart: cartState({ 202: 9, 999: 1 }) });
    await store.dispatch(actGetProductsByItems());
    expect(store.getState().cart.items).toEqual({ 202: 3 });
  });
});

describe("empty cart (C5)", () => {
  it("does not request any products when the cart is empty", async () => {
    const store = setupStore();
    const result = await store.dispatch(actGetProductsByItems());
    expect(result.payload).toEqual([]);
    expect(requestLog).toEqual([]);
  });
});

describe("cart pricing", () => {
  it("computes the subtotal from catalog prices in cents", async () => {
    // 201 = $49.99 x 3, 403 = $19.99 x 2  =>  149.97 + 39.98 = 189.95
    const store = setupStore({ cart: cartState({ 201: 3, 403: 2 }) });
    await store.dispatch(actGetProductsByItems());
    const state = store.getState();
    expect(selectCartLines(state).map((l) => [l.id, l.quantity])).toEqual([
      [201, 3],
      [403, 2],
    ]);
    expect(selectCartSubtotal(state)).toBe(189.95);
  });
});
