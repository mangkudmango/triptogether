import { STYLES } from "@/lib/trip";
import { cn } from "@/lib/utils";

export function StyleChips({ value, onChange, disabled }: { value: string[]; onChange: (v: string[]) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {STYLES.map((s) => {
        const on = value.includes(s);
        return (
          <button type="button" key={s} disabled={disabled} aria-pressed={on} onClick={() => onChange(on ? value.filter((v) => v !== s) : [...value, s])}
            className={cn("rounded-full border border-input bg-card px-3.5 py-2 text-xs text-muted-foreground", on && "border-primary bg-primary font-semibold text-primary-foreground")}>
            {s}
          </button>
        );
      })}
    </div>
  );
}
