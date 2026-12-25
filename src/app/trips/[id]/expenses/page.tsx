"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Header, TripScreen } from "@/components/trip-screen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { KINDS, myShare, settle } from "@/lib/expense";
import { thb } from "@/lib/format";
import { newId } from "@/lib/trip";
import type { Expense, Username } from "@/lib/types";

export default function Page() {
  return (
    <TripScreen>
      {({ trip, update, canEdit, username }) => {
        // รายการที่เพื่อนจดไว้ของตัวเองไม่ต้องแสดง
        const list = (trip.expenses ?? []).filter((e) => !e.personal || e.paidBy === username);
        const transfers = settle(trip);
        return (
          <>
            <Header title="ค่าใช้จ่าย" back={`/trips/${trip.id}`} sub={trip.name} />
            <main className="flex flex-col gap-4 px-5 pb-6">
              <Card className="p-4 text-center">
                <div className="text-xs text-muted-foreground">ค่าใช้จ่ายของฉันที่จดไว้</div>
                <div className="text-2xl font-extrabold">{thb(myShare(trip, username))}</div>
                <div className="text-[11px] text-muted-foreground">ส่วนที่หารกับเพื่อน + ที่จดของตัวเอง</div>
              </Card>
              <section>
                <h2 className="mb-1 text-xs font-bold text-muted-foreground">ใครต้องโอนให้ใคร</h2>
                <Card className="divide-y">
                  {transfers.map((t) => (
                    <div key={`${t.from}-${t.to}`} className="flex items-center justify-between gap-2 px-4 py-3 text-sm">
                      <span><b>{t.from}</b> โอนให้ <b>{t.to}</b></span>
                      <span className="font-extrabold text-destructive">{thb(t.amount)}</span>
                    </div>
                  ))}
                  {transfers.length === 0 && <p className="px-4 py-3 text-xs text-muted-foreground">ยังไม่มีใครต้องโอนให้ใคร</p>}
                </Card>
              </section>
              <section>
                <h2 className="mb-1 text-xs font-bold text-muted-foreground">รายการทั้งหมด</h2>
                <Card className="divide-y">
                  {list.map((e) => (
                    <div key={e.id} className="flex items-center gap-2 py-2 pr-2 pl-4">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold">{e.title}</div>
                        <div className="text-xs text-muted-foreground">{e.personal ? "ของฉันเอง" : `${e.paidBy ? `${e.paidBy} จ่าย` : "ยังไม่ได้จ่าย"} · หาร ${e.sharedBy.length} คน`}</div>
                      </div>
                      <span className="text-sm font-bold">{thb(e.amount)}</span>
                      {canEdit && <button aria-label={`ลบ ${e.title}`} onClick={() => update((t) => ({ ...t, expenses: (t.expenses ?? []).filter((x) => x.id !== e.id) }))} className="p-2 text-muted-foreground"><Trash2 className="size-4" /></button>}
                    </div>
                  ))}
                  {list.length === 0 && <p className="px-4 py-3 text-xs text-muted-foreground">ยังไม่มีรายการ เริ่มจากค่าตั๋วบินได้เลย</p>}
                </Card>
              </section>
              {canEdit && <Add members={trip.memberUsernames} me={username} add={(e) => { const id = newId(); update((t) => ({ ...t, expenses: [...(t.expenses ?? []), { ...e, id }] })); }} />}
            </main>
          </>
        );
      }}
    </TripScreen>
  );
}

function Add({ members, me, add }: { members: Username[]; me: Username; add: (e: Omit<Expense, "id">) => void }) {
  const [personal, setPersonal] = useState(false);
  const [kind, setKind] = useState<Expense["kind"]>("flight");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(me);
  const [skipped, setSkipped] = useState<Username[]>([]);
  const [error, setError] = useState("");
  const sharedBy = personal ? [me] : members.filter((m) => !skipped.includes(m));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const baht = Math.round(Number(amount) * 100) / 100;
    if (!(baht > 0)) return setError("ใส่จำนวนเงิน");
    if (sharedBy.length === 0) return setError("เลือกคนที่หารอย่างน้อย 1 คน");
    add({ kind, title: title.trim() || KINDS[kind], amount: baht, paidBy: personal ? me : paidBy || null, sharedBy, personal });
    setTitle("");
    setAmount("");
    setError("");
  }

  const label = "text-xs font-bold text-muted-foreground";
  const select = "h-11 rounded-xl border border-input bg-card px-3 text-sm font-normal text-foreground";
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <h2 className="text-sm font-bold">เพิ่มค่าใช้จ่าย</h2>
      <div className="flex rounded-xl bg-muted p-1">
        {([[false, "หารกับเพื่อน"], [true, "ของฉันเอง"]] as const).map(([v, text]) => (
          <button type="button" key={text} aria-pressed={personal === v} onClick={() => setPersonal(v)} className={`flex-1 rounded-lg p-2.5 text-sm ${personal === v ? "bg-card font-bold text-secondary-foreground shadow-sm" : "text-muted-foreground"}`}>{text}</button>
        ))}
      </div>
      <label className={`${label} flex flex-col gap-1`}>ค่าอะไร
        <select value={kind} onChange={(e) => setKind(e.target.value as Expense["kind"])} className={select}>
          {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label htmlFor="title" className={label}>รายละเอียด (ไม่ใส่ก็ได้)</label>
      <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="เช่น ค่าแท็กซี่, มื้อเย็น" />
      <label htmlFor="amount" className={label}>{personal ? "จำนวนเงิน (บาท)" : "ยอดรวมของทุกคน (บาท)"}</label>
      <Input id="amount" type="number" inputMode="decimal" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="เช่น 8000" />
      {!personal && (<>
      <label className={`${label} flex flex-col gap-1`}>ใครจ่าย
        <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)} className={select}>
          {members.map((m) => <option key={m}>{m}</option>)}
          <option value="">ยังไม่ได้จ่าย</option>
        </select>
      </label>
      <fieldset>
        <legend className={label}>หารกับใครบ้าง</legend>
        <div className="mt-1 flex flex-wrap gap-x-4">
          {members.map((m) => (
            <label key={m} className="flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" checked={!skipped.includes(m)} onChange={(e) => setSkipped(e.target.checked ? skipped.filter((x) => x !== m) : [...skipped, m])} className="size-5 accent-primary" />
              {m}
            </label>
          ))}
        </div>
      </fieldset>
      </>)}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit">เพิ่มรายการ</Button>
    </form>
  );
}
