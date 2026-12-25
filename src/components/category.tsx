import { CATEGORIES, categoryOf } from "@/lib/category";
import type { Activity, Category } from "@/lib/types";

export function CategoryTag({ activity }: { activity: Pick<Activity, "category" | "title"> }) {
  const c = CATEGORIES[categoryOf(activity)];
  return <span className="inline-block rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: c.tint, color: c.ink }}>{c.label}</span>;
}

export function CategorySelect({ value, onChange }: { value: Category; onChange: (c: Category) => void }) {
  return (
    <select aria-label="ประเภทกิจกรรม" value={value} onChange={(e) => onChange(e.target.value as Category)} className="h-12 rounded-xl border border-input bg-card px-2 text-sm">
      {Object.entries(CATEGORIES).map(([key, c]) => <option key={key} value={key}>{c.label}</option>)}
    </select>
  );
}

/** คำอธิบายสีของแต่ละประเภทกิจกรรม */
export function CategoryLegend() {
  return (
    <ul aria-label="ความหมายของสี" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border bg-card px-3 py-2 text-[11px]">
      <li className="font-bold text-muted-foreground">ความหมายของสี</li>
      {Object.entries(CATEGORIES).map(([key, c]) => (
        <li key={key} className="flex items-center gap-1">
          <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: c.color }} />
          {c.label}
        </li>
      ))}
    </ul>
  );
}
