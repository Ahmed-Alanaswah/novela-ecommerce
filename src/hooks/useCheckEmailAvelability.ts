import { useRef, useState } from "react";
import { authApi } from "@api/index";

type TStatus = "idle" | "checking" | "available" | "notAvailable" | "failed";

const useCheckEmailAvelability = () => {
  const [emailAvailabilityStatus, setEmailAvailabilityStatus] = useState<TStatus>("idle");
  const [enteredEmail, setEnteredEmail] = useState<null | string>(null);
  // Ignore responses that arrive after a newer check started.
  const latestRequest = useRef(0);

  const checkEmailAvailability = async (email: string) => {
    const requestId = ++latestRequest.current;
    setEnteredEmail(email);
    setEmailAvailabilityStatus("checking");
    try {
      const { available } = await authApi.checkEmailAvailability(email);
      if (requestId !== latestRequest.current) return;
      setEmailAvailabilityStatus(available ? "available" : "notAvailable");
    } catch {
      if (requestId !== latestRequest.current) return;
      setEmailAvailabilityStatus("failed");
    }
  };

  const resetCheckEmailAvailability = () => {
    latestRequest.current++;
    setEmailAvailabilityStatus("idle");
    setEnteredEmail(null);
  };

  return {
    emailAvailabilityStatus,
    enteredEmail,
    checkEmailAvailability,
    resetCheckEmailAvailability,
  };
};

export default useCheckEmailAvelability;
