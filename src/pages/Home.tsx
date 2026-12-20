import { useCallback } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { ArrowRight, Languages, ReceiptText, Scale, UserRound } from "lucide-react";
import { Button } from "@components/ui/button";
import { catalogApi } from "@api/index";
import useApiQuery from "@hooks/useApiQuery";
import useCategories from "@hooks/useCategories";
import usePageTitle from "@hooks/usePageTitle";
import ProductGrid from "@components/ecommerce/ProductGrid";
import CategoryCard from "@components/ecommerce/CategoryCard";
import SectionHeading from "@components/ecommerce/SectionHeading";
import ProductImage from "@components/ecommerce/ProductImage";
import { ErrorState, ProductGridSkeleton } from "@components/feedback";
import { Skeleton } from "@components/ui/skeleton";

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

const ProductRail = ({ kind }: { kind: "featured" | "new" }) => {
  const fetcher = useCallback(
    (signal: AbortSignal) =>
      catalogApi.getProducts(kind === "featured" ? { featured: true, limit: 4 } : { isNew: true, sort: "newest", limit: 4 }, { signal }),
    [kind]
  );
  const { data, loading, error, retry } = useApiQuery(`home:${kind}`, fetcher);
  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (loading || !data) return <ProductGridSkeleton count={4} />;
  return <ProductGrid products={data} />;
};

const Home = () => {
  const { t } = useTranslation();
  usePageTitle(t("common.tagline"));
  const categories = useCategories();

  const benefits = [
    { icon: Scale, title: t("home.benefitLimitsTitle"), body: t("home.benefitLimitsBody") },
    { icon: Languages, title: t("home.benefitBilingualTitle"), body: t("home.benefitBilingualBody") },
    { icon: ReceiptText, title: t("home.benefitNoPaymentTitle"), body: t("home.benefitNoPaymentBody") },
    { icon: UserRound, title: t("home.benefitDemoTitle"), body: t("home.benefitDemoBody") },
  ];

  return (
    <>
      <section aria-labelledby="hero-title" className="container-page grid items-center gap-10 py-10 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
        <div className="grid max-w-xl gap-6 animate-in fade-in slide-in-from-bottom-3 duration-700">
          <p className="text-eyebrow text-primary">{t("home.heroEyebrow")}</p>
          <h1 id="hero-title" className="text-display font-normal">
            {t("home.heroTitle")}
          </h1>
          <p className="text-lg text-muted-foreground">{t("home.heroBody")}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg">
              <Link to="/shop">
                {t("home.heroCta")}
                <ArrowRight aria-hidden="true" className="rtl:-scale-x-100" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/shop?new=1&sort=newest">{t("home.heroSecondary")}</Link>
            </Button>
          </div>
        </div>
        <div className="relative">
          <ProductImage
            src={asset("images/catalog/hero.svg")}
            alt=""
            priority
            className="aspect-[4/5] rounded-xl lg:aspect-[5/6]"
          />
          <p className="absolute start-4 bottom-4 rounded-full bg-surface/85 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            {t("product.illustrationNote")}
          </p>
        </div>
      </section>

      <section aria-labelledby="home-categories" className="container-page py-12 md:py-20">
        <SectionHeading
          id="home-categories"
          title={t("home.categoriesTitle")}
          body={t("home.categoriesBody")}
          link={{ to: "/categories", label: t("common.viewAll") }}
        />
        {categories.error ? (
          <ErrorState error={categories.error} />
        ) : (
          <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {categories.records.length === 0
              ? Array.from({ length: 5 }, (_, i) => (
                  <li key={i} className="w-[62vw] shrink-0 snap-start sm:w-auto">
                    <Skeleton className="aspect-[4/5] rounded-lg" />
                  </li>
                ))
              : categories.records.map((category) => (
                  <li key={category.id} className="w-[62vw] shrink-0 snap-start sm:w-auto">
                    <CategoryCard category={category} />
                  </li>
                ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="home-featured" className="container-page py-12 md:py-20">
        <SectionHeading
          id="home-featured"
          title={t("home.featuredTitle")}
          body={t("home.featuredBody")}
          link={{ to: "/shop", label: t("common.viewAll") }}
        />
        <ProductRail kind="featured" />
      </section>

      <section aria-label={t("home.collectionLinenEyebrow")} className="container-page grid gap-6 py-12 md:grid-cols-2 md:py-20">
        {[
          { img: "images/catalog/collection-linen.svg", eyebrow: "home.collectionLinenEyebrow", title: "home.collectionLinenTitle", cta: "home.collectionLinenCta", to: "/shop?q=linen" },
          { img: "images/catalog/collection-home.svg", eyebrow: "home.collectionHomeEyebrow", title: "home.collectionHomeTitle", cta: "home.collectionHomeCta", to: "/shop/home" },
        ].map((c) => (
          <article key={c.to} className="group relative overflow-hidden rounded-xl">
            <ProductImage src={asset(c.img)} alt="" width={1200} height={750} className="aspect-[4/3] transition-transform duration-700 ease-(--ease-editorial) group-hover:scale-[1.02] md:aspect-[8/7]" />
            <div className="absolute inset-0 flex flex-col justify-end gap-3 bg-gradient-to-t from-black/60 via-black/15 to-transparent p-6 text-white md:p-8">
              <p className="text-eyebrow text-white/85">{t(c.eyebrow as "home.collectionLinenEyebrow")}</p>
              <h2 className="max-w-sm text-[1.75rem] leading-tight font-normal md:text-[2rem]">{t(c.title as "home.collectionLinenTitle")}</h2>
              <Link to={c.to} className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold underline underline-offset-4 after:absolute after:inset-0">
                {t(c.cta as "home.collectionLinenCta")}
                <ArrowRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section aria-labelledby="home-new" className="container-page py-12 md:py-20">
        <SectionHeading
          id="home-new"
          title={t("home.newTitle")}
          body={t("home.newBody")}
          link={{ to: "/shop?new=1&sort=newest", label: t("common.viewAll") }}
        />
        <ProductRail kind="new" />
      </section>

      <section aria-labelledby="home-benefits" className="container-page py-12 md:py-20">
        <div className="rounded-xl bg-surface px-6 py-12 md:px-12">
          <h2 id="home-benefits" className="mb-10 text-[1.75rem] leading-tight font-medium md:text-[2.25rem]">
            {t("home.benefitsTitle")}
          </h2>
          <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ icon: Icon, title, body }) => (
              <li key={title} className="grid content-start gap-3">
                <Icon aria-hidden="true" className="size-6 text-primary" strokeWidth={1.5} />
                <h3 className="font-sans text-base font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};

export default Home;
