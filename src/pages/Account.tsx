import { useTranslation } from "react-i18next";
import { useAppSelector } from "@store/hooks";
import usePageTitle from "@hooks/usePageTitle";
import DemoResetDialog from "@components/layout/DemoResetDialog";

const Account = () => {
  const { t } = useTranslation();
  usePageTitle(t("account.profileTitle"));
  const user = useAppSelector((state) => state.auth.user);
  if (!user) return null;
  return (
    <section aria-labelledby="profile-title" className="grid max-w-xl gap-8">
      <header className="grid gap-2">
        <h1 id="profile-title" className="text-headline font-normal">{t("account.profileTitle")}</h1>
        <p className="text-muted-foreground">{t("account.profileBody")}</p>
      </header>
      <dl className="grid divide-y rounded-xl border bg-surface">
        <div className="grid gap-1 px-6 py-4 sm:grid-cols-[8rem_1fr]">
          <dt className="text-sm text-muted-foreground">{t("account.name")}</dt>
          <dd className="font-semibold">{user.firstName} {user.lastName}</dd>
        </div>
        <div className="grid gap-1 px-6 py-4 sm:grid-cols-[8rem_1fr]">
          <dt className="text-sm text-muted-foreground">{t("account.email")}</dt>
          <dd className="font-semibold" dir="ltr">{user.email}</dd>
        </div>
      </dl>
      <div className="grid gap-2 rounded-xl border border-dashed p-6">
        <p className="text-sm text-muted-foreground">{t("demo.resetBody")}</p>
        <div>
          <DemoResetDialog triggerProps={{ variant: "outline", className: "no-underline px-4" }} />
        </div>
      </div>
    </section>
  );
};

export default Account;
