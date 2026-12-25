import type { Expense, Trip, Username } from "@/lib/types";

export const KINDS = { flight: "ตั๋วบิน (ไป-กลับ)", stay: "ที่พัก", other: "อื่น ๆ" } as const;

/** ส่วนที่ user ต้องออกเอง ระบุ kind เพื่อดูเฉพาะหมวด */
export const myShare = (trip: Trip, user: Username, kind?: Expense["kind"]) =>
  Math.round(
    (trip.expenses ?? [])
      .filter((e) => (!kind || e.kind === kind) && e.sharedBy.includes(user))
      .reduce((s, e) => s + e.amount / e.sharedBy.length, 0) * 100,
  ) / 100;

export interface Transfer {
  from: Username;
  to: Username;
  amount: number;
}

/** ใครต้องโอนให้ใครเท่าไร (คิดเป็นสตางค์ กันเศษทศนิยมเพี้ยน) รายการที่ยังไม่มีคนจ่ายไม่นำมาคิด */
export function settle(trip: Trip): Transfer[] {
  const balance = new Map<Username, number>(trip.memberUsernames.map((m) => [m, 0]));
  const add = (m: Username, n: number) => balance.set(m, (balance.get(m) ?? 0) + n);
  for (const e of trip.expenses ?? []) {
    if (!e.paidBy || e.sharedBy.length === 0) continue;
    const total = Math.round(e.amount * 100);
    const each = Math.floor(total / e.sharedBy.length);
    add(e.paidBy, total);
    // เศษที่หารไม่ลงตัว แจกคนละ 1 สตางค์
    e.sharedBy.forEach((m, i) => add(m, -(each + (i < total - each * e.sharedBy.length ? 1 : 0))));
  }
  const owe = [...balance].filter(([, n]) => n < 0).map(([m, n]) => ({ m, n: -n }));
  const get = [...balance].filter(([, n]) => n > 0).map(([m, n]) => ({ m, n }));
  const transfers: Transfer[] = [];
  for (let i = 0, j = 0; i < owe.length && j < get.length; ) {
    const n = Math.min(owe[i].n, get[j].n);
    transfers.push({ from: owe[i].m, to: get[j].m, amount: n / 100 });
    owe[i].n -= n;
    get[j].n -= n;
    if (!owe[i].n) i++;
    if (!get[j].n) j++;
  }
  return transfers;
}
