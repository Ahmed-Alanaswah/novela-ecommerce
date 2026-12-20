import { Navigate, useLocation } from "react-router";
import { useAppSelector } from "@store/hooks";

/**
 * Renders children only for authenticated users. Otherwise it *returns* a
 * <Navigate> element (it never calls Navigate as a function, which broke the
 * rules of hooks) and the protected page is never mounted, so it cannot fire
 * requests without a session.
 *
 * This is a UX guard only — real authorization is the API's job (simulated by MSW).
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const sessionNotice = useAppSelector((state) => state.auth.sessionNotice);
  const location = useLocation();

  if (!accessToken) {
    const message = sessionNotice === "session_expired" ? "session_expired" : "login_required";
    return (
      <Navigate
        to={`/login?message=${message}`}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
