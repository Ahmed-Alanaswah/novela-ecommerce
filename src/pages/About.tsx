import { useTranslation } from "react-i18next";
import usePageTitle from "@hooks/usePageTitle";

const About = () => {
  const { t } = useTranslation();
  usePageTitle(t("about.title"));
  return (
    <article className="container-page max-w-3xl py-12 md:py-20">
      <p className="text-eyebrow mb-4 text-primary">NOVELA</p>
      <h1 className="text-headline mb-8 font-normal">{t("about.title")}</h1>
      <div className="grid gap-5 text-lg leading-relaxed text-muted-foreground">
        <p>{t("about.body1")}</p>
        <p>{t("about.body2")}</p>
        <p>{t("about.body3")}</p>
      </div>
    </article>
  );
};

export default About;
