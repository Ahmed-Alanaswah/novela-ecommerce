import { Navigate, useLocation } from "react-router";
import { useAppSelector } from "@store/hooks";
import { safeRedirectPath } from "@utils/safeRedirect";

/**
 * Login/register are only for signed-out visitors. Once a session exists the
 * visitor is sent back to the page that required login (validated as an
 * in-app path) or to the home page.
 */
const GuestRoute = ({ children }: { children: React.ReactNode }) => {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const location = useLocation();
  if (accessToken) {
    const from = (location.state as { from?: unknown } | null)?.from;
    return <Navigate to={safeRedirectPath(from)} replace />;
  }
  return <>{children}</>;
};

export default GuestRoute;
