import type { Price, Trip } from "@/lib/types";

const date = (iso: string) => new Date(`${iso}T00:00:00`);
const short = new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short" });

export function tripDays(trip: Trip): number | null {
  if (!trip.startDate || !trip.endDate) return trip.days.length || null;
  return Math.round((date(trip.endDate).getTime() - date(trip.startDate).getTime()) / 86_400_000) + 1;
}

export function tripDateRange(trip: Trip): string {
  if (!trip.startDate || !trip.endDate) return "ยังไม่กำหนดวัน";
  return `${short.format(date(trip.startDate))} – ${short.format(date(trip.endDate))}`;
}

export const thb = (n: number) => `฿${n.toLocaleString("th-TH")}`;

export function price(p: Price | null): string {
  if (!p) return "ยังไม่ระบุราคา";
  if (p.amount === 0) return "ฟรี";
  const local = new Intl.NumberFormat("th-TH", { style: "currency", currency: p.currency, maximumFractionDigits: 0 }).format(p.amount);
  return p.currency === "THB" ? local : `${local} (~${thb(p.thbEstimate)})`;
}
