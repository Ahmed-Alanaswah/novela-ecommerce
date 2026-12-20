import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import useLocale from "@hooks/useLocale";
import type { ICategory } from "@types";
import ProductImage from "./ProductImage";

const CategoryCard = ({ category, priority = false }: { category: ICategory; priority?: boolean }) => {
  const { pick } = useLocale();
  return (
    <Link
      to={`/shop/${category.prefix}`}
      className="group relative block overflow-hidden rounded-lg focus-visible:outline-offset-4"
    >
      <ProductImage
        src={category.img}
        alt=""
        priority={priority}
        className="aspect-[4/5] transition-transform duration-700 ease-(--ease-editorial) group-hover:scale-[1.03]"
      />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/55 via-black/20 to-transparent p-5 pt-16 text-white">
        <span className="grid gap-0.5">
          <span className="font-display text-title font-medium">{pick(category.title)}</span>
          <span className="text-xs text-white/85">{pick(category.tagline)}</span>
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className="size-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
        />
      </span>
    </Link>
  );
};

export default CategoryCard;
