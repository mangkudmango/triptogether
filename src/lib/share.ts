import type { Trip } from "@/lib/types";

// เฟส 1 ยังไม่มีฐานข้อมูล จึงฝังสำเนาแผนไว้หลัง # ของลิงก์ (ส่วนนี้ไม่ถูกส่งไปที่ server)
export interface SharedPlan {
  name: string;
  destination: string;
  days: { city: string; activities: { time: string; title: string; mapsQuery: string }[] }[];
}

export function shareLink(trip: Trip): string {
  const plan: SharedPlan = {
    name: trip.name,
    destination: trip.destination,
    days: trip.days.map((d) => ({ city: d.city, activities: d.activities.map(({ time, title, mapsQuery }) => ({ time, title, mapsQuery })) })),
  };
  return `${window.location.origin}/share#${encodeURIComponent(JSON.stringify(plan))}`;
}

export function parseShare(hash: string): SharedPlan | null {
  try {
    const plan = JSON.parse(decodeURIComponent(hash.replace(/^#/, ""))) as SharedPlan;
    return Array.isArray(plan.days) && plan.days.every((d) => Array.isArray(d.activities)) ? plan : null;
  } catch {
    return null;
  }
}
