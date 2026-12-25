import type { Activity, Category } from "@/lib/types";

export const CATEGORIES: Record<Category, { label: string; color: string; tint: string; ink: string }> = {
  sight: { label: "เที่ยว", color: "#0ea5e9", tint: "#e0f2fe", ink: "#075985" },
  food: { label: "กิน", color: "#f97316", tint: "#ffedd5", ink: "#9a3412" },
  cafe: { label: "คาเฟ่", color: "#ec4899", tint: "#fce7f3", ink: "#9d174d" },
  shop: { label: "ช้อป", color: "#a855f7", tint: "#f3e8ff", ink: "#6b21a8" },
  travel: { label: "เดินทาง/ที่พัก", color: "#10b981", tint: "#d1fae5", ink: "#065f46" },
};

export function categoryOf(a: Pick<Activity, "category" | "title">): Category {
  if (a.category && a.category in CATEGORIES) return a.category;
  if (/คาเฟ่|กาแฟ|ขนม|ไอศกรีม/.test(a.title)) return "cafe";
  if (/กิน|อาหาร|กลางวัน|มื้อ|ข้าว|ตลาดโต้รุ่ง/.test(a.title)) return "food";
  if (/ช้อป|ห้าง|ซื้อ|ตลาด/.test(a.title)) return "shop";
  if (/สนามบิน|เครื่องบิน|รถไฟ|เดินทาง|โรงแรม|ที่พัก|เช็กอิน/.test(a.title)) return "travel";
  return "sight";
}
