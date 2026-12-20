import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { cn } from "@lib/utils";

type Props = {
  id?: string;
  eyebrow?: string;
  title: string;
  body?: string;
  link?: { to: string; label: string };
  as?: "h1" | "h2";
  className?: string;
};

const SectionHeading = ({ id, eyebrow, title, body, link, as: Tag = "h2", className }: Props) => (
  <div className={cn("mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10", className)}>
    <div className="grid max-w-2xl gap-2">
      {eyebrow && <p className="text-eyebrow text-primary">{eyebrow}</p>}
      <Tag id={id} className={cn("font-medium", Tag === "h1" ? "text-headline" : "text-[1.75rem] leading-tight md:text-[2.25rem]")}>
        {title}
      </Tag>
      {body && <p className="text-muted-foreground">{body}</p>}
    </div>
    {link && (
      <Link
        to={link.to}
        className="group inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
      >
        {link.label}
        <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
      </Link>
    )}
  </div>
);

export default SectionHeading;
