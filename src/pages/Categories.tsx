import { useTranslation } from "react-i18next";
import useCategories from "@hooks/useCategories";
import usePageTitle from "@hooks/usePageTitle";
import CategoryCard from "@components/ecommerce/CategoryCard";
import SectionHeading from "@components/ecommerce/SectionHeading";
import { ErrorState } from "@components/feedback";
import { Skeleton } from "@components/ui/skeleton";

const Categories = () => {
  const { t } = useTranslation();
  usePageTitle(t("categories.title"));
  const { records, error } = useCategories();
  return (
    <div className="container-page py-10 md:py-14">
      <SectionHeading as="h1" title={t("categories.title")} body={t("categories.body")} />
      {error ? (
        <ErrorState error={error} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {records.length === 0
            ? Array.from({ length: 5 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="aspect-[4/5] rounded-lg" />
                </li>
              ))
            : records.map((category, index) => (
                <li key={category.id}>
                  <CategoryCard category={category} priority={index < 3} />
                </li>
              ))}
        </ul>
      )}
    </div>
  );
};

export default Categories;
