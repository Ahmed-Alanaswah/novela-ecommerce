import type { TProduct } from "@types";
import { cn } from "@lib/utils";
import ProductCard from "./ProductCard";

type Props = { products: TProduct[]; className?: string; priorityCount?: number; label?: string };

const ProductGrid = ({ products, className, priorityCount = 0, label }: Props) => (
  <ul
    aria-label={label}
    className={cn("grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6", className)}
  >
    {products.map((product, index) => (
      <li key={product.id}>
        <ProductCard product={product} priority={index < priorityCount} />
      </li>
    ))}
  </ul>
);

export default ProductGrid;
