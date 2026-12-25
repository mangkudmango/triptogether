"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { BottomNav } from "@/components/bottom-nav";
import { RequireUser } from "@/components/require-user";
import { StyleChips } from "@/components/style-chips";
import { Header } from "@/components/trip-screen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { repo } from "@/lib/data";
import { defaultChecklist, newId } from "@/lib/trip";
import type { DayPlan } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Page() {
  return <RequireUser>{(u) => <NewTrip username={u} />}</RequireUser>;
}

const DAY = 86_400_000;

function NewTrip({ username }: { username: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", destination: "", start: "", end: "", budget: "", wishes: "", accessCode: "" });
  const [fixed, setFixed] = useState(true);
  const [styles, setStyles] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const bind = (key: keyof typeof form) => ({ id: key, value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }) });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.destination.trim()) return setError("กรอกชื่อทริปและสถานที่ที่จะไป");
    const dayCount = fixed ? Math.round((Date.parse(form.end) - Date.parse(form.start)) / DAY) + 1 : null;
    if (fixed && !(dayCount! >= 1 && dayCount! <= 14)) return setError("เลือกวันไปและวันกลับ (ไม่เกิน 14 วัน)");
    const budgetThb = Number(form.budget) > 0 ? Number(form.budget) : null;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/ai/plan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ destination: form.destination, dayCount, budgetThb, styles, wishes: form.wishes, accessCode: form.accessCode }),
      });
      if (!res.ok) throw new Error();
      const plan = (await res.json()) as { source: string; reason?: string; days: DayPlan[] };
      const id = newId() + newId();
      await repo.createTrip({
        id,
        name: form.name.trim(),
        destination: form.destination.trim(),
        startDate: fixed ? form.start : null,
        endDate: fixed ? form.end : null,
        ownerUsername: username,
        memberUsernames: [username],
        preferences: { [username]: { budgetThb, styles, wishes: form.wishes } },
        days: plan.days,
        planNote: plan.source === "ai" ? undefined : plan.reason,
        checklist: defaultChecklist(),
        createdAt: new Date().toISOString(),
      }, username);
      router.push(`/trips/${id}`);
    } catch {
      setError("สร้างทริปไม่สำเร็จ ลองอีกครั้ง");
      setBusy(false);
    }
  }

  const label = "text-xs font-bold text-muted-foreground";
  return (
    <>
      <div className="flex-1">
        <Header title="สร้างทริปใหม่" back="/" />
        <form onSubmit={submit} noValidate className="flex flex-col gap-3 px-5 pb-6">
          <label htmlFor="name" className={label}>ตั้งชื่อทริป (ชื่ออะไรก็ได้)</label>
          <Input {...bind("name")} placeholder="เช่น ทริปสุดสัปดาห์, เที่ยวกับแก๊งเพื่อน" />
          <label htmlFor="destination" className={label}>ไปเที่ยวที่ไหน</label>
          <Input {...bind("destination")} placeholder="ชื่อเมืองหรือประเทศ เช่น ฉงชิ่ง, ญี่ปุ่น" />
          <span className={label}>วันเดินทาง</span>
          <div className="flex rounded-xl bg-muted p-1">
            {[[true, "กำหนดวันแล้ว"], [false, "ยังไม่รู้ · ให้ AI คิดให้"]].map(([v, text]) => (
              <button type="button" key={String(v)} aria-pressed={fixed === v} onClick={() => setFixed(v as boolean)} className={cn("flex-1 rounded-lg p-2.5 text-xs text-muted-foreground", fixed === v && "bg-card font-bold text-secondary-foreground shadow-sm")}>{text as string}</button>
            ))}
          </div>
          {fixed && (
            <div className="grid grid-cols-2 gap-2">
              <label className={label}>วันไป<Input type="date" {...bind("start")} className="mt-1" /></label>
              <label className={label}>วันกลับ<Input type="date" {...bind("end")} min={form.start} className="mt-1" /></label>
            </div>
          )}
          <label htmlFor="budget" className={label}>งบต่อคน (บาท)</label>
          <Input {...bind("budget")} type="number" inputMode="numeric" min="0" placeholder="เช่น 12000" />
          <span className={label}>สไตล์การเที่ยว</span>
          <StyleChips value={styles} onChange={setStyles} />
          <label htmlFor="wishes" className={label}>อยากทำอะไรที่นั่น (ไม่ใส่ก็ได้)</label>
          <Input {...bind("wishes")} placeholder="เช่น ดูหมีแพนด้า, กินหม้อไฟ" />
          <label htmlFor="accessCode" className={label}>รหัสเปิดใช้ AI (ถามจากเจ้าของเว็บ)</label>
          <Input {...bind("accessCode")} autoComplete="off" placeholder="ถ้าไม่ใส่ จะได้แค่แผนตัวอย่าง" />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={busy}><Sparkles />{busy ? "กำลังร่างแผน…" : "ให้ AI ช่วยร่างแผน"}</Button>
          {busy && <p role="status" className="rounded-xl bg-muted p-3 text-center text-sm font-bold text-secondary-foreground">กำลังสร้างแผน รอประมาณ 1 นาที<br />อย่าปิดหรือเปลี่ยนหน้านี้นะ</p>}
        </form>
      </div>
      <BottomNav />
    </>
  );
}
