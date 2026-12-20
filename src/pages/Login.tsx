import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { ArrowRight, Info } from "lucide-react";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import { PasswordInput } from "@components/ui/password-input";
import { Field } from "@components/ui/field";
import { FormError } from "@components/feedback";
import useLogin from "@hooks/useLogin";
import usePageTitle from "@hooks/usePageTitle";
import { DEMO_ACCOUNTS } from "@mocks/data/demoAccounts";

const NOTICES = ["login_required", "session_expired", "account_created"] as const;
type Notice = (typeof NOTICES)[number];
const isNotice = (value: string | null): value is Notice => NOTICES.includes(value as Notice);

const Login = () => {
  const { t } = useTranslation();
  usePageTitle(t("nav.login"));
  const { form, submitForm, signIn, loading, error, message } = useLogin();
  const { register, handleSubmit, formState: { errors } } = form;
  const pending = loading === "pending";
  const fieldError = (key?: string) => (key ? t(key as "validation.required") : undefined);

  return (
    <div className="container-page grid gap-12 py-12 md:py-20 lg:grid-cols-[1fr_24rem] lg:gap-20">
      <div className="grid max-w-md content-start gap-8">
        <header className="grid gap-3">
          <h1 className="text-headline font-normal">{t("auth.loginTitle")}</h1>
          <p className="text-muted-foreground">{t("auth.loginSubtitle")}</p>
        </header>

        {isNotice(message) && (
          <p role="status" className="flex items-start gap-2 rounded-md bg-accent px-4 py-3 text-sm font-medium text-accent-foreground">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {t(`auth.notice_${message}`)}
          </p>
        )}

        <form noValidate onSubmit={handleSubmit(submitForm)} className="grid gap-5">
          <FormError error={error} />
          <Field id="login-email" label={t("auth.email")} error={fieldError(errors.email?.message)}>
            {(aria) => <Input {...aria} type="email" autoComplete="username" {...register("email")} />}
          </Field>
          <Field id="login-password" label={t("auth.password")} error={fieldError(errors.password?.message)}>
            {(aria) => <PasswordInput {...aria} autoComplete="current-password" {...register("password")} />}
          </Field>
          <Button type="submit" size="lg" disabled={pending} aria-busy={pending || undefined}>
            {pending ? t("auth.loggingIn") : t("auth.loginButton")}
          </Button>
          <p className="text-xs text-muted-foreground">{t("auth.simulatedNotice")}</p>
        </form>

        <p className="text-sm text-muted-foreground">
          {t("auth.noAccount")}{" "}
          <Link to="/register" className="font-semibold text-foreground underline underline-offset-4">
            {t("auth.createAccount")}
          </Link>
        </p>
      </div>

      <aside aria-labelledby="demo-accounts" className="grid content-start gap-5 rounded-xl bg-surface p-6 md:p-8">
        <p className="text-eyebrow text-primary">{t("common.demo")}</p>
        <h2 id="demo-accounts" className="font-display text-title font-medium">{t("auth.demoTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("auth.demoBody")}</p>
        <ul className="grid gap-3">
          {DEMO_ACCOUNTS.map((account) => (
            <li key={account.email}>
              <button
                type="button"
                disabled={pending}
                onClick={() => signIn({ email: account.email, password: account.password })}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3.5 text-start transition-colors hover:border-foreground/40 disabled:cursor-wait disabled:opacity-60"
              >
                <span className="grid gap-0.5">
                  <span className="text-sm font-semibold">{t("auth.useAccount", { name: account.name })}</span>
                  <span className="text-xs text-muted-foreground" dir="ltr">{account.email}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
};

export default Login;
