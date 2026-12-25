"use client";

import Link from "next/link";
import { useState } from "react";
import { StyleChips } from "@/components/style-chips";
import { Header, TripScreen } from "@/components/trip-screen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { repo } from "@/lib/data";
import { thb } from "@/lib/format";
import { inviteLink } from "@/lib/invite";
import { needsPassword } from "@/lib/session";
import { isApproved } from "@/lib/trip";
import type { Preference, Trip } from "@/lib/types";

export default function Page() {
  return (
    <TripScreen>
      {({ trip, update, canEdit, username }) => (
        <>
          <Header title="ชวนเพื่อน & โหวต" back={`/trips/${trip.id}`} />
          <main className="flex flex-col gap-4 px-5 pb-6">
            {canEdit && needsPassword && <InviteByLink trip={trip} update={update} />}
            {canEdit && <Invite trip={trip} add={(name) => update((t) => ({ ...t, memberUsernames: [...new Set([...t.memberUsernames, name])] }))} />}
            <section>
              <h2 className="mb-1 text-xs font-bold text-muted-foreground">สมาชิกในทริป ({trip.memberUsernames.length})</h2>
              <Card className="divide-y px-4">
                {trip.memberUsernames.map((m) => {
                  const p = trip.preferences[m];
                  return (
                    <div key={m} className="flex items-center gap-3 py-3">
                      <div className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{m[0].toUpperCase()}</div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold">{m}{m === trip.ownerUsername && " · เจ้าของทริป"}</div>
                        <div className="text-[11px] text-muted-foreground">{p ? [p.budgetThb && thb(p.budgetThb), ...p.styles, p.wishes].filter(Boolean).join(" · ") || "ยังไม่ระบุความต้องการ" : "ยังไม่ระบุความต้องการ"}</div>
                      </div>
                    </div>
                  );
                })}
              </Card>
            </section>
            {canEdit && <MyPreference initial={trip.preferences[username]} save={(p) => update((t) => ({ ...t, preferences: { ...t.preferences, [username]: p } }))} />}
            <section className="flex flex-col gap-2">
              <h2 className="text-xs font-bold text-muted-foreground">สถานะการโหวตแผน</h2>
              {trip.days.map((day, i) => {
                const waiting = trip.memberUsernames.filter((m) => !day.votes.includes(m));
                return (
                  <Link key={day.id} href={`/trips/${trip.id}/days/${i + 1}`}>
                    <Card className={`border-l-4 p-3 ${isApproved(trip, day) ? "border-l-[#10b981]" : "border-l-[#fbbf24]"}`}>
                      <div className="flex justify-between text-sm font-semibold"><span>วันที่ {i + 1} · {day.city}</span><span className="text-xs">{isApproved(trip, day) ? "อนุมัติแล้ว" : "รออนุมัติ"}</span></div>
                      <p className="mt-1 text-[11px] text-muted-foreground">เห็นด้วย {trip.memberUsernames.length - waiting.length}/{trip.memberUsernames.length}{waiting.length > 0 && ` · รอ ${waiting.join(", ")}`}</p>
                    </Card>
                  </Link>
                );
              })}
            </section>
          </main>
        </>
      )}
    </TripScreen>
  );
}

function InviteByLink({ trip, update }: { trip: Trip; update: (change: (t: Trip) => Trip) => void }) {
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");

  async function share(renew: boolean) {
    const fresh = crypto.randomUUID();
    const code = renew ? fresh : (trip.inviteCode ?? fresh);
    if (code !== trip.inviteCode) update((t) => ({ ...t, inviteCode: renew ? fresh : (t.inviteCode ?? fresh) }));
    const url = inviteLink({ trip: trip.id, code, name: trip.name });
    setLink(url);
    try {
      await navigator.clipboard.writeText(url);
      setMessage(renew ? "คัดลอกลิงก์ใหม่แล้ว ลิงก์เก่าใช้ไม่ได้" : "คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย");
    } catch {
      setMessage("กดค้างที่ลิงก์ด้านล่างเพื่อคัดลอก");
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-input bg-secondary p-4">
      <h2 className="text-sm font-bold text-secondary-foreground">ชวนเพื่อนด้วยลิงก์</h2>
      <p className="text-[11px] text-muted-foreground">เพื่อนที่ยังไม่มีบัญชี กดลิงก์ สมัคร แล้วเข้าทริปได้เลย ใครมีลิงก์ก็เข้าร่วมและแก้ทริปได้</p>
      <Button onClick={() => share(false)}>คัดลอกลิงก์ชวนเพื่อน</Button>
      {link && <input readOnly aria-label="ลิงก์ชวนเพื่อน" value={link} onFocus={(e) => e.target.select()} className="rounded-lg border bg-card p-2 text-xs" />}
      <p aria-live="polite" className="text-[11px] text-muted-foreground">{message}</p>
      {trip.inviteCode && <button type="button" onClick={() => share(true)} className="py-1 text-[11px] font-semibold text-primary">ยกเลิกลิงก์เก่า แล้วสร้างใหม่</button>}
    </div>
  );
}

function Invite({ trip, add }: { trip: Trip; add: (name: string) => void }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim().toLowerCase();
    if (trip.memberUsernames.includes(n)) return setMessage("อยู่ในทริปแล้ว");
    const found = await repo.userExists(n).catch(() => null);
    if (found === null) return setMessage("เช็กชื่อไม่สำเร็จ ลองอีกครั้ง");
    if (!found) return setMessage(needsPassword ? "ยังไม่มีชื่อนี้ ให้เพื่อนสมัครก่อน" : "ยังไม่มีชื่อนี้ ให้เพื่อนเข้าใช้งานในเครื่องนี้ก่อน");
    add(n);
    setName("");
    setMessage(`เพิ่ม ${n} แล้ว`);
  }
  return (
    <form onSubmit={submit} className="rounded-2xl border border-input bg-secondary p-4">
      <label htmlFor="invite" className="text-sm font-bold text-secondary-foreground">เพิ่มเพื่อนด้วยชื่อที่เขาใช้ในแอป</label>
      <div className="mt-2 flex gap-2"><Input id="invite" value={name} onChange={(e) => setName(e.target.value)} autoCapitalize="none" placeholder="เช่น bow" /><Button type="submit">เพิ่ม</Button></div>
      <p aria-live="polite" className="mt-2 text-[11px] text-muted-foreground">{message || "เพื่อนต้องสมัครในเว็บนี้ก่อน ถึงจะเพิ่มได้"}</p>
    </form>
  );
}

function MyPreference({ initial, save }: { initial?: Preference; save: (p: Preference) => void }) {
  const [budget, setBudget] = useState(initial?.budgetThb?.toString() ?? "");
  const [styles, setStyles] = useState(initial?.styles ?? []);
  const [wishes, setWishes] = useState(initial?.wishes ?? "");
  const [saved, setSaved] = useState(false);
  return (
    <form onSubmit={(e) => { e.preventDefault(); save({ budgetThb: Number(budget) > 0 ? Number(budget) : null, styles, wishes: wishes.trim() }); setSaved(true); }} onChange={() => setSaved(false)}>
      <Card className="flex flex-col gap-2 p-4">
        <h2 className="text-sm font-bold">ความต้องการของฉัน</h2>
        <Input aria-label="งบต่อคน (บาท)" type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="งบต่อคน (บาท)" />
        <StyleChips value={styles} onChange={(v) => { setStyles(v); setSaved(false); }} />
        <Input aria-label="สิ่งที่อยากทำ" value={wishes} onChange={(e) => setWishes(e.target.value)} placeholder="สิ่งที่อยากทำ" />
        <Button type="submit" variant="secondary">{saved ? "บันทึกแล้ว" : "บันทึก"}</Button>
      </Card>
    </form>
  );
}
