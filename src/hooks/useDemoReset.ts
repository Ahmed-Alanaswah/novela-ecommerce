import { useCallback, useState } from "react";
import { demoApi } from "@api/index";
import { useAppDispatch } from "@store/hooks";
import { authLogout } from "@store/auth/authSlice";
import { clearCart } from "@store/cart/cartSlice";

/**
 * Restores the synthetic demo: the mock API drops saved demo orders/wishlists and
 * all sessions, and the client signs out and empties the cart.
 */
const useDemoReset = () => {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);

  const reset = useCallback(async () => {
    setPending(true);
    try {
      await demoApi.reset();
      return true;
    } catch {
      return false;
    } finally {
      // Local state is cleared even if the mock API is unavailable.
      dispatch(authLogout());
      dispatch(clearCart());
      setPending(false);
    }
  }, [dispatch]);

  return { reset, pending };
};

export default useDemoReset;
