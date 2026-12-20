import { useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { actLikeToggle } from "@store/wishlist/wishlistSlice";
import { cn } from "@lib/utils";

type Props = { id: number; title: string; className?: string; size?: "sm" | "md" };

/**
 * Wishlist toggle. While a request is in flight the button is marked busy and
 * further clicks are ignored by the thunk, so rapid clicks cannot create duplicates.
 */
const LikeButton = ({ id, title, className, size = "sm" }: Props) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const signedIn = useAppSelector((state) => Boolean(state.auth.accessToken));
  const liked = useAppSelector((state) => state.wishlist.itemsId.includes(id));
  const pending = useAppSelector((state) => state.wishlist.pendingIds.includes(id));

  const onClick = async () => {
    if (!signedIn) {
      toast(t("product.loginToSave"), {
        action: {
          label: t("nav.login"),
          onClick: () =>
            navigate("/login", { state: { from: `${location.pathname}${location.search}` } }),
        },
      });
      return;
    }
    const result = await dispatch(actLikeToggle(id));
    if (actLikeToggle.fulfilled.match(result)) {
      toast.success(t(result.payload.type === "add" ? "product.savedToWishlist" : "product.removedFromWishlist"), {
        description: title,
      });
    } else if (actLikeToggle.rejected.match(result) && !result.meta.condition) {
      toast.error(t("errors.UNKNOWN"));
    }
  };

  return (
    <button
      type="button"
      data-testid={`like-${id}`}
      aria-pressed={signedIn ? liked : undefined}
      aria-busy={pending || undefined}
      aria-label={t(liked ? "product.removeFromWishlist" : "product.addToWishlist", { title })}
      onClick={onClick}
      className={cn(
        "grid cursor-pointer place-items-center rounded-full bg-surface/90 text-foreground shadow-soft backdrop-blur transition-[transform,background-color] hover:scale-105 hover:bg-surface active:scale-95",
        size === "sm" ? "size-10" : "size-12",
        pending && "opacity-70",
        className
      )}
    >
      <Heart
        aria-hidden="true"
        strokeWidth={1.75}
        className={cn(size === "sm" ? "size-[1.15rem]" : "size-5", liked && "fill-primary text-primary")}
      />
    </button>
  );
};

export default LikeButton;
