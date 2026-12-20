import { cn } from "@lib/utils";

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** Above-the-fold images load eagerly with high priority; the rest lazily. */
  priority?: boolean;
  width?: number;
  height?: number;
};

/** Fixed aspect ratio (4:5 by default) so images never shift the layout while loading. */
const ProductImage = ({ src, alt, className, priority = false, width = 800, height = 1000 }: Props) => (
  <img
    src={src}
    alt={alt}
    width={width}
    height={height}
    loading={priority ? "eager" : "lazy"}
    decoding="async"
    // React 18 does not know `fetchPriority`; the lowercase attribute is passed through.
    {...{ fetchpriority: priority ? "high" : "auto" }}
    className={cn("h-auto w-full bg-surface-muted object-cover", className)}
  />
);

export default ProductImage;
