import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";
import { Button, type ButtonProps } from "@components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@components/ui/dialog";
import useDemoReset from "@hooks/useDemoReset";

const DemoResetDialog = ({ triggerProps }: { triggerProps?: ButtonProps }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { reset, pending } = useDemoReset();

  const confirm = async () => {
    const ok = await reset();
    setOpen(false);
    if (ok) toast.success(t("demo.resetDone"));
    else toast.error(t("errors.MOCK_API_UNAVAILABLE"));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="link" size="sm" {...triggerProps}>
          <RotateCcw aria-hidden="true" />
          {t("demo.reset")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("demo.resetTitle")}</DialogTitle>
          <DialogDescription>{t("demo.resetBody")}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("common.cancel")}</Button>
          </DialogClose>
          <Button onClick={confirm} disabled={pending}>
            {t("demo.resetConfirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DemoResetDialog;
