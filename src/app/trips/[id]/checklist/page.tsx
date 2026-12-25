"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Header, TripScreen } from "@/components/trip-screen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { isApproved, newId } from "@/lib/trip";
import type { ChecklistItem } from "@/lib/types";

const GROUPS = ["เอกสาร", "จองล่วงหน้า", "ของใช้"];

export default function Page() {
  return (
    <TripScreen>
      {({ trip, update, canEdit }) => {
        const set = (fn: (l: ChecklistItem[]) => ChecklistItem[]) => update((t) => ({ ...t, checklist: fn(t.checklist) }));
        const patch = (id: string, p: Partial<ChecklistItem>) => set((l) => l.map((c) => (c.id === id ? { ...c, ...p } : c)));
        const allApproved = trip.days.length > 0 && trip.days.every((d) => isApproved(trip, d));
        return (
          <>
            <Header title="เช็กลิสต์" back={`/trips/${trip.id}`} sub={`${trip.name} · เสร็จ ${trip.checklist.filter((c) => c.done).length}/${trip.checklist.length}`} />
            <main className="flex flex-col gap-4 px-5 pb-6">
              {!allApproved && <p className="rounded-xl bg-secondary p-3 text-xs text-secondary-foreground">เมื่อทุกคนเห็นด้วยครบทุกวัน รายการจองจากแผนจะถูกเพิ่มให้อัตโนมัติ</p>}
              {GROUPS.map((group) => (
                <section key={group}>
                  <h2 className="mb-1 text-xs font-bold text-muted-foreground">{group}</h2>
                  <Card className="divide-y">
                    {trip.checklist.filter((c) => c.group === group).map((c) => (
                      <div key={c.id} className="flex items-center gap-2 py-2 pr-2 pl-4">
                        <label className="flex min-h-9 flex-1 items-center gap-3 text-sm">
                          <input type="checkbox" checked={c.done} disabled={!canEdit} onChange={(e) => patch(c.id, { done: e.target.checked })} className="size-5 accent-primary" />
                          <span className={c.done ? "text-muted-foreground line-through" : ""}>{c.text}</span>
                        </label>
                        <select aria-label={`ผู้รับผิดชอบ ${c.text}`} value={c.assignee ?? ""} disabled={!canEdit} onChange={(e) => patch(c.id, { assignee: e.target.value || undefined })} className="max-w-24 rounded-lg bg-secondary px-1 py-1 text-[11px] text-secondary-foreground">
                          <option value="">ใครทำ?</option>
                          {trip.memberUsernames.map((m) => <option key={m}>{m}</option>)}
                        </select>
                        {canEdit && <button aria-label={`ลบ ${c.text}`} onClick={() => set((l) => l.filter((x) => x.id !== c.id))} className="p-2 text-muted-foreground"><Trash2 className="size-4" /></button>}
                      </div>
                    ))}
                  </Card>
                </section>
              ))}
              {canEdit && <Add add={(group, text) => { const id = newId(); set((l) => [...l, { id, group, text, done: false }]); }} />}
            </main>
          </>
        );
      }}
    </TripScreen>
  );
}

function Add({ add }: { add: (group: string, text: string) => void }) {
  const [group, setGroup] = useState(GROUPS[2]);
  const [text, setText] = useState("");
  return (
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) add(group, text.trim()); setText(""); }}>
      <select aria-label="หมวด" value={group} onChange={(e) => setGroup(e.target.value)} className="rounded-xl border border-input bg-card px-2 text-xs">{GROUPS.map((g) => <option key={g}>{g}</option>)}</select>
      <Input aria-label="รายการใหม่" value={text} onChange={(e) => setText(e.target.value)} placeholder="+ เพิ่มรายการ" />
      <Button type="submit" variant="dashed">เพิ่ม</Button>
    </form>
  );
}
