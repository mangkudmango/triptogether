import { makeSamplePlan } from "@/lib/sample-plan";
import { defaultChecklist, newId } from "@/lib/trip";
import type { Activity, Category, DayPlan, Preference, Trip, Username } from "@/lib/types";

function krabiDays(): DayPlan[] {
  const act = (time: string, title: string, category: Category, mapsQuery: string, lat: number, lng: number, note?: string): Activity =>
    ({ id: newId(), time, title, category, mapsQuery, lat, lng, note, price: null });
  const day = (city: string, activities: Activity[]): DayPlan => ({ id: newId(), city, votes: [], activities });
  return [
    day("กระบี่ทาวน์ · อ่าวนาง", [
      act("10:00", "ถึงสนามบินกระบี่ · รับรถ", "travel", "Krabi International Airport", 8.0991, 98.9862),
      act("12:00", "กินอาหารทะเล · อ่าวนาง", "food", "seafood restaurant Ao Nang Krabi", 8.0323, 98.8233),
      act("18:00", "ช้อปถนนคนเดินกระบี่", "shop", "Krabi Walking Street", 8.0628, 98.9165, "เปิดเฉพาะบางวัน โปรดเช็กก่อน"),
    ]),
    day("ไร่เลย์", [
      act("09:00", "หาดไร่เลย์", "sight", "Railay Beach, Krabi", 8.0109, 98.8371, "นั่งเรือจากอ่าวนาง"),
      act("15:00", "คาเฟ่ริมทะเล · อ่าวนาง", "cafe", "beach cafe Ao Nang Krabi", 8.0323, 98.8233),
    ]),
    day("คลองท่อม", [
      act("09:30", "สระมรกต", "sight", "Emerald Pool Krabi", 7.9254, 99.2646, "เตรียมชุดว่ายน้ำ"),
      act("13:00", "กินข้าวกลางวันก่อนกลับ", "food", "restaurant Khlong Thom Krabi", 7.93, 99.14),
    ]),
  ];
}

export function sampleTrips(owner: Username): Trip[] {
  const members = (...others: string[]) => [...new Set([owner, ...others])];
  const prefs = (names: string[], budgetThb: number): Record<string, Preference> =>
    Object.fromEntries(names.map((n) => [n, { budgetThb, styles: ["อาหารเด็ด"], wishes: "" }]));
  const base = { ownerUsername: owner, createdAt: new Date().toISOString() };
  const italy = members("bow", "cream", "nut");
  const cm = members("ploy", "bow");
  const family = members("dad", "mom");
  const italyDays = makeSamplePlan("อิตาลี", 3);
  italyDays[0].votes = italy.filter((m) => m !== owner);
  return [
    { ...base, id: "italy", name: "ทริปอิตาลี", destination: "อิตาลี", startDate: "2027-04-14", endDate: "2027-04-16", memberUsernames: italy, preferences: prefs(italy, 12000), days: italyDays, checklist: defaultChecklist() },
    { ...base, id: "chiangmai", name: "เที่ยวเชียงใหม่", destination: "เชียงใหม่", startDate: "2027-03-02", endDate: "2027-03-04", memberUsernames: cm, preferences: prefs(cm, 3200), days: makeSamplePlan("เชียงใหม่", 3), checklist: defaultChecklist() },
    { ...base, id: "krabi", name: "เที่ยวกระบี่กับครอบครัว", destination: "กระบี่", startDate: "2027-05-01", endDate: "2027-05-03", memberUsernames: family, preferences: prefs(family, 6000), days: krabiDays(), checklist: defaultChecklist() },
  ];
}
