import { sampleTrips } from "@/lib/data/sample-trips";
import { newId, withBookingItems } from "@/lib/trip";
import type { Activity, Category, ChecklistItem, DayPlan, Expense, Preference, Trip, Username } from "@/lib/types";

/** ทริปตัวอย่างสำหรับพรีเซนต์: มีเพื่อนสมมติ ค่าใช้จ่าย โหวต และเช็กลิสต์ครบ */
export const DEMO_NAMES = ["อิตาลีกับแก๊งเพื่อน", "เชียงใหม่สุดสัปดาห์", "กระบี่กับครอบครัว"];

const act = (time: string, title: string, category: Category, mapsQuery: string, baht: number, lat: number, lng: number): Activity =>
  ({ id: newId(), time, title, category, mapsQuery, lat, lng, price: { amount: baht, currency: "THB", thbEstimate: baht } });
const day = (city: string, activities: Activity[]): DayPlan => ({ id: newId(), city, votes: [], activities });

const chiangMai = () => [
  day("ดอยสุเทพ · นิมมาน", [
    act("09:00", "วัดพระธาตุดอยสุเทพ", "sight", "Wat Phra That Doi Suthep, Chiang Mai", 50, 18.8049, 98.9216),
    act("12:00", "กินข้าวซอย", "food", "Khao Soi Mae Sai, Chiang Mai", 80, 18.7997, 98.975),
    act("15:00", "คาเฟ่ย่านนิมมาน", "cafe", "cafe Nimman Chiang Mai", 120, 18.797, 98.9677),
  ]),
  day("เมืองเก่า", [
    act("10:00", "วัดเจดีย์หลวง", "sight", "Wat Chedi Luang, Chiang Mai", 50, 18.787, 98.9865),
    act("13:00", "ช้อปตลาดวโรรส", "shop", "Warorot Market, Chiang Mai", 300, 18.7903, 99.0007),
    act("18:00", "ถนนคนเดินท่าแพ", "shop", "Tha Phae Walking Street, Chiang Mai", 200, 18.7877, 98.9933),
  ]),
  day("แม่ริม", [
    act("09:30", "สวนพฤกษศาสตร์ฯ", "sight", "Queen Sirikit Botanic Garden, Chiang Mai", 100, 18.8969, 98.8622),
    act("13:00", "กลางวันก่อนกลับ", "food", "restaurant Mae Rim Chiang Mai", 150, 18.914, 98.944),
  ]),
];

export function demoTrips(owner: Username): Trip[] {
  const [italy, , krabi] = sampleTrips(owner);
  const team = (...others: string[]) => [...new Set([owner, ...others])];
  const prefs = (names: string[], budgetThb: number): Record<string, Preference> =>
    Object.fromEntries(names.map((n) => [n, { budgetThb, styles: ["อาหารเด็ด", "คาเฟ่"], wishes: "" }]));
  const spend = (kind: Expense["kind"], title: string, amount: number, paidBy: Username | null, sharedBy: Username[], personal = false): Expense =>
    ({ id: newId(), kind, title, amount, paidBy, sharedBy, personal });
  const list = (rows: [group: string, text: string, done: boolean, assignee?: Username][]): ChecklistItem[] =>
    rows.map(([group, text, done, assignee]) => ({ id: newId(), group, text, done, assignee }));

  const it = team("bow", "cream", "nut");
  const cm = team("ploy", "beam");
  const fam = team("dad", "mom");
  const days = chiangMai();
  days[0].votes = cm;
  days[1].votes = cm.filter((m) => m !== owner);
  const prices = [0, 500, 100, 250, 150, 0, 200];
  let i = 0;
  const krabiDays = krabi.days.map((d) => ({ ...d, activities: d.activities.map((a) => { const baht = prices[i++ % prices.length]; return { ...a, price: { amount: baht, currency: "THB", thbEstimate: baht } }; }) }));

  const checklist = () => list([
    ["เอกสาร", "บัตรประชาชน / พาสปอร์ต", true, owner],
    ["เอกสาร", "ตั๋วเดินทาง", false, owner],
    ["จองล่วงหน้า", "ที่พัก", true, owner],
    ["ของใช้", "ยาประจำตัว + ยาสามัญ", false],
  ]);
  return [
    { ...italy, name: DEMO_NAMES[0], memberUsernames: it, preferences: prefs(it, 45000), checklist: checklist(), expenses: [
      spend("flight", "ตั๋วบินไป-กลับ 4 ที่นั่ง", 112000, owner, it),
      spend("stay", "โรงแรมในโรม", 24000, "bow", it),
      spend("other", "มื้อค่ำที่ทราสเตเวเร", 3200, "cream", it),
      spend("other", "ของฝาก", 1500, owner, [owner], true),
    ] },
    { ...italy, name: DEMO_NAMES[1], destination: "เชียงใหม่", startDate: "2027-03-05", endDate: "2027-03-07", memberUsernames: cm, preferences: prefs(cm, 6000), days, checklist: checklist(), expenses: [
      spend("flight", "ตั๋วบินไป-กลับ", 6300, "ploy", cm),
      spend("stay", "โฮสเทลย่านนิมมาน", 2400, owner, cm),
      spend("other", "ค่าเช่ารถ", 1800, "beam", cm),
    ] },
    { ...krabi, name: DEMO_NAMES[2], memberUsernames: fam, preferences: prefs(fam, 10000), days: krabiDays, checklist: checklist(), expenses: [
      spend("flight", "ตั๋วบินไป-กลับ", 9000, "dad", fam),
      spend("stay", "รีสอร์ตอ่าวนาง", 6000, null, fam),
      spend("other", "ครีมกันแดด", 350, owner, [owner], true),
    ] },
  ].map((t) => withBookingItems({ ...t, id: newId() + newId(), ownerUsername: owner }));
}
