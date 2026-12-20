import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { TriangleAlert } from "lucide-react";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import { PasswordInput } from "@components/ui/password-input";
import { Field } from "@components/ui/field";
import { FormError } from "@components/feedback";
import useRegister from "@hooks/useRegister";
import usePageTitle from "@hooks/usePageTitle";

const Register = () => {
  const { t } = useTranslation();
  usePageTitle(t("auth.registerTitle"));
  const { submitForm, emailOnBlurHandler, register, handleSubmit, errors, emailAvailabilityStatus, loading, error } =
    useRegister();
  const pending = loading === "pending";
  const fieldError = (key?: string) => (key ? t(key as "validation.required") : undefined);

  const emailStatus =
    emailAvailabilityStatus === "checking"
      ? t("auth.emailChecking")
      : emailAvailabilityStatus === "available"
        ? t("auth.emailAvailable")
        : undefined;
  const emailError =
    fieldError(errors.email?.message) ?? (emailAvailabilityStatus === "notAvailable" ? t("auth.emailTaken") : undefined);

  return (
    <div className="container-page max-w-xl py-12 md:py-20">
      <header className="mb-8 grid gap-3">
        <h1 className="text-headline font-normal">{t("auth.registerTitle")}</h1>
        <p className="text-muted-foreground">{t("auth.registerSubtitle")}</p>
      </header>

      <p className="mb-8 flex items-start gap-3 rounded-md border border-warning/40 px-4 py-3 text-sm font-medium text-warning">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span id="register-notice">{t("auth.registerNotice")}</span>
      </p>

      <form noValidate onSubmit={handleSubmit(submitForm)} aria-describedby="register-notice" className="grid gap-5">
        <FormError error={error} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="reg-first" label={t("auth.firstName")} error={fieldError(errors.firstName?.message)}>
            {(aria) => <Input {...aria} autoComplete="off" {...register("firstName")} />}
          </Field>
          <Field id="reg-last" label={t("auth.lastName")} error={fieldError(errors.lastName?.message)}>
            {(aria) => <Input {...aria} autoComplete="off" {...register("lastName")} />}
          </Field>
        </div>
        <Field id="reg-email" label={t("auth.email")} error={emailError} status={emailError ? undefined : emailStatus}>
          {(aria) => (
            <Input {...aria} type="email" autoComplete="off" dir="ltr" {...register("email", { onBlur: emailOnBlurHandler })} />
          )}
        </Field>
        <Field id="reg-password" label={t("auth.password")} hint={t("auth.passwordHint")} error={fieldError(errors.password?.message)}>
          {(aria) => <PasswordInput {...aria} autoComplete="new-password" {...register("password")} />}
        </Field>
        <Field id="reg-confirm" label={t("auth.confirmPassword")} error={fieldError(errors.confirmPassword?.message)}>
          {(aria) => <PasswordInput {...aria} autoComplete="new-password" {...register("confirmPassword")} />}
        </Field>
        <Button
          type="submit"
          size="lg"
          disabled={pending || emailAvailabilityStatus === "checking"}
          aria-busy={pending || undefined}
        >
          {pending ? t("auth.registering") : t("auth.registerButton")}
        </Button>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        {t("auth.haveAccount")}{" "}
        <Link to="/login" className="font-semibold text-foreground underline underline-offset-4">
          {t("nav.login")}
        </Link>
      </p>
    </div>
  );
};

export default Register;
