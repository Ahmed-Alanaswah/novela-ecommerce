import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { type SubmitHandler, useForm } from "react-hook-form";
import { useLocation, useSearchParams } from "react-router";
import { actAuthLogin, resetAuthError } from "@store/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { signInSchema, type signInType } from "@validations/signInSchema";

/**
 * After a successful login the <GuestRoute> wrapping this page redirects the
 * user (to the page that required login, or home) — no imperative navigation here.
 */
const useLogin = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { error, loading } = useAppSelector((state) => state.auth);
  const form = useForm<signInType>({ mode: "onBlur", resolver: zodResolver(signInSchema) });

  const signIn = async ({ email, password }: signInType) => {
    // Keep router state: it carries the page to return to after login.
    if (searchParams.get("message")) {
      setSearchParams("", { replace: true, state: location.state });
    }
    await dispatch(actAuthLogin({ email, password }));
  };

  const submitForm: SubmitHandler<signInType> = signIn;

  useEffect(() => {
    return () => {
      dispatch(resetAuthError());
    };
  }, [dispatch]);

  return { form, submitForm, signIn, loading, error, message: searchParams.get("message") };
};

export default useLogin;
