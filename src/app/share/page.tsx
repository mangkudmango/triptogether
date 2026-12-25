"use client";

import { useSyncExternalStore } from "react";
import { Card } from "@/components/ui/card";
import { parseShare } from "@/lib/share";
import { HOURS_WARNING } from "@/lib/trip";

const subscribe = (f: () => void) => {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
};

export default function SharePage() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const plan = parseShare(hash);
  if (!plan) return <p className="p-6 text-sm text-muted-foreground">ลิงก์ไม่ถูกต้องหรือไม่ครบ</p>;
  return (
    <main className="flex flex-col gap-3 p-5">
      <h1 className="text-xl font-extrabold">{plan.name}</h1>
      <p className="text-xs text-muted-foreground">{plan.destination} · สำเนาแผน ณ ตอนแชร์ (ดูอย่างเดียว)</p>
      {plan.days.map((day, i) => (
        <Card key={i} className="p-4">
          <h2 className="text-sm font-bold">วันที่ {i + 1} · {day.city}</h2>
          <ul className="mt-2 flex flex-col gap-2 text-sm">
            {day.activities.map((a, j) => (
              <li key={j} className="flex gap-3"><span className="text-muted-foreground">{a.time}</span><a className="text-secondary-foreground underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.mapsQuery)}`}>{a.title}</a></li>
            ))}
          </ul>
        </Card>
      ))}
      <p className="text-center text-[11px] text-muted-foreground">{HOURS_WARNING}</p>
    </main>
  );
}
