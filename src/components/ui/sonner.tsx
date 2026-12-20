import { Toaster as Sonner } from "sonner";
import { useTheme } from "@theme/useTheme";
import useLocale from "@hooks/useLocale";

/** Toast region: follows the active theme and text direction; announced politely. */
export const Toaster = () => {
  const { resolved } = useTheme();
  const { dir } = useLocale();
  return (
    <Sonner
      theme={resolved}
      dir={dir}
      position={dir === "rtl" ? "bottom-left" : "bottom-right"}
      toastOptions={{
        classNames: {
          toast: "!rounded-md !border-border !bg-surface !text-foreground !font-sans !shadow-soft",
          description: "!text-muted-foreground",
        },
      }}
    />
  );
};
