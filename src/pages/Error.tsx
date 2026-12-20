import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { useTranslation } from "react-i18next";
import { Compass } from "lucide-react";
import { Button } from "@components/ui/button";
import Wordmark from "@components/brand/Wordmark";
import usePageTitle from "@hooks/usePageTitle";

/**
 * Route error boundary. 404 and 400 get specific copy; anything else is a
 * generic error (details are logged, never shown).
 *
 * `inLayout`: rendered inside the main layout's <main>, so the header, navigation
 * and footer stay available. Without it (an error in the layout itself) the page
 * stands alone with its own <main>.
 */
const Error = ({ inLayout = false }: { inLayout?: boolean }) => {
  const { t } = useTranslation();
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const [title, body] =
    status === 404
      ? [t("errors.notFoundTitle"), t("errors.notFoundBody")]
      : status === 400
        ? [t("errors.badRequestTitle"), t("errors.badRequestBody")]
        : [t("errors.title"), t("errors.UNKNOWN")];
  usePageTitle(title);
  if (status >= 500) console.error(error);

  const content = (
    <div className="grid max-w-md justify-items-center gap-6 text-center">
      {!inLayout && (
        <Link to="/" aria-label="NOVELA">
          <Wordmark />
        </Link>
      )}
      <Compass aria-hidden="true" className="size-10 text-primary" strokeWidth={1.25} />
      <p className="text-eyebrow text-muted-foreground tabular">{status}</p>
      <h1 className="text-headline font-normal">{title}</h1>
      <p className="text-muted-foreground">{body}</p>
      <Button asChild>
        <Link to="/">{t("errors.goHome")}</Link>
      </Button>
    </div>
  );

  if (inLayout) {
    return <section className="container-page grid place-items-center py-20 md:py-28">{content}</section>;
  }
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-6 py-16">
      {content}
    </main>
  );
};

export default Error;
