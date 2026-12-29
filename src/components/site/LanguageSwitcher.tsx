import { Button } from "@/components/ui/button";
import { LANGS } from "@/lib/site";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t.common.language} className={cn("inline-flex rounded-full border border-gold/60 bg-background/70 p-1 backdrop-blur", className)}>
      {LANGS.map((l) => (
        <Button variant="ghost" size="sm"
          key={l.code}
          type="button"
          onClick={() => setLang(l.code)}
          aria-pressed={lang === l.code}
          title={l.label}
          aria-label={l.label}
          className={cn(
            "h-auto min-h-11 rounded-full px-3 py-1 text-base font-medium transition-colors",
            lang === l.code ? "bg-saffron text-primary-foreground shadow-glow" : "text-foreground hover:text-primary",
          )}
        >
          {l.label}
        </Button>
      ))}
    </div>
  );
}
