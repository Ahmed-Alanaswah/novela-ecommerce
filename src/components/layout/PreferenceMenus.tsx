import { useTranslation } from "react-i18next";
import { Languages, Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import { useTheme } from "@theme/useTheme";
import { isThemePreference, type ThemePreference } from "@theme/theme";
import useLocale from "@hooks/useLocale";
import { LOCALES } from "@i18n/index";
import type { Locale } from "@types";
import { cn } from "@lib/utils";

const themeIcon = { light: Sun, dark: Moon, system: Monitor } as const;
const themeOptions: ThemePreference[] = ["light", "dark", "system"];
const themeLabelKey = { light: "nav.themeLight", dark: "nav.themeDark", system: "nav.themeSystem" } as const;

export const LanguageMenu = () => {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1.5 px-3">
          <Languages aria-hidden="true" />
          {/* The accessible name contains the visible label (WCAG 2.5.3). */}
          <span className="sr-only">{t("nav.language")}: </span>
          <span className="text-xs font-bold uppercase" lang={locale}>
            {locale === "en" ? "EN" : "ع"}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("nav.language")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={locale} onValueChange={(value) => setLocale(value as Locale)}>
          {LOCALES.map((code) => (
            <DropdownMenuRadioItem key={code} value={code} lang={code}>
              {t(`languages.${code}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const ThemeMenu = () => {
  const { t } = useTranslation();
  const { preference, resolved, setPreference } = useTheme();
  const Icon = themeIcon[preference === "system" ? resolved : preference];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`${t("nav.theme")}: ${t(themeLabelKey[preference])}`}>
          <Icon aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("nav.theme")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={preference}
          onValueChange={(value) => isThemePreference(value) && setPreference(value)}
        >
          {themeOptions.map((option) => {
            const OptionIcon = themeIcon[option];
            return (
              <DropdownMenuRadioItem key={option} value={option}>
                <OptionIcon aria-hidden="true" />
                {t(themeLabelKey[option])}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/** Segmented controls for the mobile drawer, where nested menus are awkward. */
const Segmented = <T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; lang?: string }[];
  onChange: (value: T) => void;
}) => (
  <fieldset className="grid gap-2">
    <legend className="mb-2 text-xs font-semibold text-muted-foreground">{label}</legend>
    <div className="flex gap-1 rounded-full bg-surface-muted p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          lang={option.lang}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex-1 cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
            value === option.value ? "bg-surface text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  </fieldset>
);

export const MobilePreferences = () => {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const { preference, setPreference } = useTheme();
  return (
    <div className="grid gap-5">
      <Segmented
        label={t("nav.language")}
        value={locale}
        onChange={(value) => setLocale(value)}
        options={LOCALES.map((code) => ({ value: code, label: t(`languages.${code}`), lang: code }))}
      />
      <Segmented
        label={t("nav.theme")}
        value={preference}
        onChange={setPreference}
        options={themeOptions.map((option) => ({ value: option, label: t(themeLabelKey[option]) }))}
      />
    </div>
  );
};
