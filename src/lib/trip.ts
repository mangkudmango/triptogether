import type { Activity, ChecklistItem, DayPlan, Trip } from "@/lib/types";

export const newId = () => Math.random().toString(36).slice(2, 10);

export const STYLES = ["ประวัติศาสตร์", "คาเฟ่", "ธรรมชาติ", "อาหารเด็ด", "ช้อปปิ้ง", "ชิล ๆ"];

export const HOURS_WARNING = "เวลาเปิด-ปิดและราคาเป็นค่าประมาณ โปรดเช็กอีกครั้งก่อนไป";

export const isApproved = (trip: Trip, day: DayPlan) =>
  day.activities.length > 0 && trip.memberUsernames.every((m) => day.votes.includes(m));

export const dayCost = (day: DayPlan) => day.activities.reduce((sum, a) => sum + (a.price?.thbEstimate ?? 0), 0);

/** ต้นทุนแผนทั้งกลุ่ม (ราคาในแผนเป็นราคาต่อคน) */
export const plannedTotal = (trip: Trip) => trip.days.reduce((s, d) => s + dayCost(d), 0) * trip.memberUsernames.length;

/** งบรวม: คนที่ยังไม่กรอก ใช้ค่าเฉลี่ยของคนที่กรอกแล้ว */
export function budgetTotal(trip: Trip): number | null {
  const given = trip.memberUsernames.map((m) => trip.preferences[m]?.budgetThb).filter((n): n is number => typeof n === "number" && n > 0);
  if (given.length === 0) return null;
  return Math.round((given.reduce((a, b) => a + b, 0) / given.length) * trip.memberUsernames.length);
}

export const mapsUrl = (a: Activity) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.mapsQuery)}`;

export function routeUrl(activities: Activity[]): string {
  const q = activities.map((a) => a.mapsQuery);
  const params = new URLSearchParams({ api: "1", destination: q.at(-1) ?? "" });
  if (q.length > 1) params.set("origin", q[0]);
  if (q.length > 2) params.set("waypoints", q.slice(1, -1).join("|"));
  return `https://www.google.com/maps/dir/?${params}`;
}

/** เมื่อทุกวันผ่านโหวต เติมรายการจองจากกิจกรรมที่มีค่าใช้จ่าย (ไม่เติมซ้ำ) */
export function withBookingItems(trip: Trip): Trip {
  if (trip.days.length === 0 || !trip.days.every((d) => isApproved(trip, d))) return trip;
  const have = new Set(trip.checklist.map((c) => c.id));
  const extra: ChecklistItem[] = trip.days
    .flatMap((d) => d.activities)
    .filter((a) => a.price && a.price.amount > 0 && !have.has(`book-${a.id}`))
    .map((a) => ({ id: `book-${a.id}`, group: "จองล่วงหน้า", text: a.title, done: false }));
  return extra.length ? { ...trip, checklist: [...trip.checklist, ...extra] } : trip;
}

/** ลบวันออกจากทริป: ลดวันกลับลง 1 วัน และเอารายการจองของวันนั้นออก */
export function removeDay(trip: Trip, dayId: string): Trip {
  const day = trip.days.find((d) => d.id === dayId);
  if (!day || trip.days.length <= 1) return trip;
  const booked = new Set(day.activities.map((a) => `book-${a.id}`));
  return {
    ...trip,
    days: trip.days.filter((d) => d.id !== dayId),
    endDate: trip.endDate && new Date(Date.parse(trip.endDate) - 86_400_000).toISOString().slice(0, 10),
    checklist: trip.checklist.filter((c) => !booked.has(c.id)),
  };
}

export const DAY_COLORS = ["#7c5cfc", "#0284c7", "#db2777", "#ea580c", "#059669"];

export const defaultChecklist = (): ChecklistItem[] =>
  [
    ["เอกสาร", "บัตรประชาชน / พาสปอร์ต"],
    ["เอกสาร", "ตั๋วเดินทาง"],
    ["จองล่วงหน้า", "ที่พัก"],
    ["ของใช้", "ยาประจำตัว + ยาสามัญ"],
  ].map(([group, text]) => ({ id: newId(), group, text, done: false }));
