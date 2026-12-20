import { useEffect } from "react";
import { useNavigate } from "react-router";
import { type SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { actAuthRegister, resetAuthError } from "@store/auth/authSlice";
import { signUpSchema, type signUpType } from "@validations/signUpSchema";
import useCheckEmailAvelability from "./useCheckEmailAvelability";

const useRegister = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);
  const {
    resetCheckEmailAvailability,
    emailAvailabilityStatus,
    enteredEmail,
    checkEmailAvailability,
  } = useCheckEmailAvelability();
  const {
    register,
    handleSubmit,
    getFieldState,
    trigger,
    formState: { errors },
  } = useForm<signUpType>({
    mode: "onBlur",
    resolver: zodResolver(signUpSchema),
  });

  const submitForm: SubmitHandler<signUpType> = async (data) => {
    const { firstName, lastName, email, password } = data;
    const result = await dispatch(actAuthRegister({ firstName, lastName, email, password }));
    if (actAuthRegister.fulfilled.match(result)) {
      navigate("/login?message=account_created");
    }
  };

  const emailOnBlurHandler = async (e: React.FocusEvent<HTMLInputElement>) => {
    await trigger("email");
    const value = e.target.value;
    const { isDirty, invalid } = getFieldState("email");
    if (isDirty && !invalid && enteredEmail !== value) {
      checkEmailAvailability(value);
    }
    if (isDirty && invalid && enteredEmail) {
      resetCheckEmailAvailability();
    }
  };

  useEffect(() => {
    return () => {
      dispatch(resetAuthError());
    };
  }, [dispatch]);

  return {
    submitForm,
    emailOnBlurHandler,
    register,
    handleSubmit,
    errors,
    emailAvailabilityStatus,
    loading,
    error,
  };
};

export default useRegister;
