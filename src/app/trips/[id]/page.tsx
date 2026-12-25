"use client";

import Link from "next/link";
import { useState } from "react";
import { DeleteDay } from "@/components/delete-day";
import { DeleteTrip } from "@/components/delete-trip";
import { Header, TripScreen } from "@/components/trip-screen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { myShare } from "@/lib/expense";
import { price, thb, tripDateRange } from "@/lib/format";
import { shareLink } from "@/lib/share";
import { budgetTotal, dayCost, DAY_COLORS, isApproved, newId, removeDay } from "@/lib/trip";

export default function Page() {
  return (
    <TripScreen>
      {({ trip, update, canEdit, username }) => {
        // ตัวเลขในการ์ดเป็นของผู้ใช้คนเดียว (ต่อคน)
        const average = budgetTotal(trip);
        const budget = trip.preferences[username]?.budgetThb || (average && Math.round(average / trip.memberUsernames.length));
        const activities = trip.days.reduce((s, d) => s + dayCost(d), 0);
        const flight = myShare(trip, username, "flight");
        const stay = myShare(trip, username, "stay");
        // ค่าใช้จ่าย "อื่น ๆ" ไม่บวกเพิ่ม เพราะอาจซ้ำกับราคากิจกรรมในแผน
        const planned = Math.round((activities + flight + stay) * 100) / 100;
        const approved = trip.days.filter((d) => isApproved(trip, d)).length;
        return (
          <>
            <Header title={trip.name} back="/" />
            <main className="flex flex-col gap-3 px-5 pb-6">
              {trip.planNote && <p className="rounded-xl bg-[#fff2e8] p-3 text-xs text-destructive">นี่คือแผนตัวอย่าง ({trip.planNote}) แก้กิจกรรมเองได้ในแต่ละวัน</p>}
              <Card className="p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{tripDateRange(trip)} · {trip.days.length} วัน · {trip.destination}</span>
                  <Link href={`/trips/${trip.id}/members`} className="rounded-full bg-secondary px-3 py-1.5 font-semibold whitespace-nowrap text-secondary-foreground">+ ชวนเพื่อน · {trip.memberUsernames.length} คน</Link>
                </div>
                <div className="mt-3 flex items-end justify-between text-xs text-muted-foreground">
                  <div>ค่าทริปของฉัน (ต่อคน)<div className="text-lg font-extrabold text-destructive">{thb(planned)}</div></div>
                  <div className="text-right">งบต่อคน<div className="text-2xl font-extrabold text-foreground">{budget ? thb(budget) : "ยังไม่ระบุ"}</div></div>
                </div>
                {budget && <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${Math.min(100, (planned / budget) * 100)}%` }} /></div>}
                {budget && planned > budget && <p className="mt-2 text-xs text-destructive">เกินงบ {thb(planned - budget)}</p>}
                <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1 text-xs text-muted-foreground">
                  <dt>กิจกรรมในแผน</dt><dd className="text-right">{thb(activities)}</dd>
                  <dt>ตั๋วบิน</dt><dd className="text-right">{flight ? thb(flight) : "ยังไม่ใส่"}</dd>
                  <dt>ที่พัก</dt><dd className="text-right">{stay ? thb(stay) : "ยังไม่ใส่"}</dd>
                </dl>
                <Link href={`/trips/${trip.id}/expenses`} className="mt-3 block rounded-xl bg-secondary p-3 text-center text-sm font-bold text-secondary-foreground">จดค่าใช้จ่าย / หารกับเพื่อน ›</Link>
              </Card>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold">แผนแต่ละวัน</h2>
                <Link href={`/trips/${trip.id}/checklist`} className="rounded-full bg-[#e7fbf8] px-3 py-1.5 text-[11px] font-semibold text-[#06695f]">อนุมัติ {approved}/{trip.days.length} วัน · เช็กลิสต์ ›</Link>
              </div>
              {trip.days.map((day, i) => (
                <Link key={day.id} href={`/trips/${trip.id}/days/${i + 1}`}>
                  <Card className="flex items-center gap-3 border-l-[6px] p-3" style={{ borderLeftColor: DAY_COLORS[i % DAY_COLORS.length] }}>
                    <div className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl text-[11px] font-bold text-white" style={{ background: DAY_COLORS[i % DAY_COLORS.length] }}><span>วัน</span><span>{i + 1}</span></div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">{day.city}</div>
                      <div className="truncate text-xs text-muted-foreground">{day.activities.length} ที่ · {day.activities.map((a) => a.title).join(", ")}</div>
                    </div>
                    <div className="text-right text-xs"><div className="font-bold">~{thb(dayCost(day))}</div><div className="text-muted-foreground">{isApproved(trip, day) ? "อนุมัติแล้ว" : "รอโหวต"}</div></div>
                  </Card>
                </Link>
              ))}
              {canEdit && <Button variant="dashed" onClick={() => { const id = newId(); update((t) => ({ ...t, endDate: t.endDate && new Date(Date.parse(t.endDate) + 86_400_000).toISOString().slice(0, 10), days: [...t.days, { id, city: t.destination, activities: [], votes: [] }] })); }}>+ เพิ่มวัน</Button>}
              {canEdit && trip.days.length > 1 && <DeleteDay key={trip.days.length} label={`วันสุดท้าย (วันที่ ${trip.days.length})`} onConfirm={() => { const last = trip.days[trip.days.length - 1].id; update((t) => removeDay(t, last)); }} />}
              <Share url={() => shareLink(trip)} />
              {trip.ownerUsername === username && <DeleteTrip id={trip.id} name={trip.name} username={username} />}
              <p className="text-center text-[11px] text-muted-foreground">ราคาในแผนเป็นราคาต่อคน เช่น {price(trip.days[0]?.activities[0]?.price ?? null)}</p>
            </main>
          </>
        );
      }}
    </TripScreen>
  );
}

function Share({ url }: { url: () => string }) {
  const [state, setState] = useState<{ copied: boolean; link: string }>({ copied: false, link: "" });
  async function copy() {
    const link = url();
    try {
      await navigator.clipboard.writeText(link);
      setState({ copied: true, link: "" });
    } catch {
      setState({ copied: false, link });
    }
  }
  return (
    <>
      <Button variant="secondary" onClick={copy}>{state.copied ? "คัดลอกลิงก์แล้ว" : "แชร์ลิงก์ดูอย่างเดียว"}</Button>
      {state.link && <input readOnly aria-label="ลิงก์แชร์" value={state.link} onFocus={(e) => e.target.select()} className="rounded-lg border bg-card p-2 text-xs" />}
    </>
  );
}
