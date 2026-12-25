import { newId, withBookingItems } from "@/lib/trip";
import type { Activity, Category, ChecklistItem, DayPlan, Expense, Preference, Trip, Username } from "@/lib/types";

/** ทริปตัวอย่างสำหรับพรีเซนต์ ราคาเป็นค่าสมมติโดยประมาณ แต่ละทริปโชว์ฟีเจอร์ต่างกัน */
export const DEMO_NAMES = ["คริสต์มาสที่อิตาลีกับครอบครัว", "เชียงใหม่ 3 วันกับแก๊งเพื่อน", "โซโล่กระบี่ 2 วัน 1 คืน"];

const act = (time: string, title: string, category: Category, mapsQuery: string, baht: number, lat: number, lng: number): Activity =>
  ({ id: newId(), time, title, category, mapsQuery, lat, lng, price: { amount: baht, currency: "THB", thbEstimate: baht } });
const day = (city: string, activities: Activity[]): DayPlan => ({ id: newId(), city, votes: [], activities });

const euro = (time: string, title: string, category: Category, mapsQuery: string, amount: number, lat: number, lng: number): Activity =>
  ({ id: newId(), time, title, category, mapsQuery, lat, lng, price: { amount, currency: "EUR", thbEstimate: amount * 39 } });

const italy = () => [
  day("โรม · วาติกัน", [
    euro("09:00", "พิพิธภัณฑ์วาติกัน", "sight", "Vatican Museums", 25, 41.9065, 12.4536),
    euro("13:00", "มหาวิหารเซนต์ปีเตอร์", "sight", "St. Peter's Basilica", 0, 41.9022, 12.4539),
    euro("19:00", "มื้อค่ำ Da Enzo al 29", "food", "Da Enzo al 29, Rome", 35, 41.8881, 12.4777),
  ]),
  day("โรม · คืนก่อนคริสต์มาส", [
    euro("09:30", "โคลอสเซียม", "sight", "Colosseum, Rome", 18, 41.8902, 12.4922),
    euro("14:00", "น้ำพุเทรวี", "sight", "Trevi Fountain, Rome", 0, 41.9009, 12.4833),
    euro("15:30", "คาเฟ่ Sant'Eustachio", "cafe", "Sant'Eustachio Il Caffe, Rome", 8, 41.8983, 12.4754),
    euro("19:30", "ดินเนอร์ Roscioli", "food", "Roscioli Salumeria con Cucina, Rome", 60, 41.894, 12.4737),
  ]),
  day("โรม · วันคริสต์มาส", [
    euro("11:00", "จัตุรัสเซนต์ปีเตอร์ รับพรคริสต์มาส", "sight", "Saint Peter's Square", 0, 41.9022, 12.4568),
    euro("15:00", "จัตุรัสนาโวนา", "sight", "Piazza Navona, Rome", 0, 41.8992, 12.4731),
    euro("17:00", "บันไดสเปน ชมไฟคริสต์มาส", "sight", "Spanish Steps, Rome", 0, 41.906, 12.4828),
  ]),
  day("ฟลอเรนซ์", [
    euro("08:30", "รถไฟความเร็วสูงไป-กลับฟลอเรนซ์", "travel", "Firenze Santa Maria Novella", 100, 43.7765, 11.248),
    euro("11:00", "จัตุรัสดูโอโม", "sight", "Piazza del Duomo, Florence", 0, 43.7731, 11.256),
    euro("13:00", "กลางวัน Trattoria Mario", "food", "Trattoria Mario, Florence", 25, 43.7762, 11.2546),
    euro("15:00", "สะพานเวคคิโอ", "sight", "Ponte Vecchio", 0, 43.768, 11.2531),
  ]),
  day("โรม · วันกลับ", [
    euro("10:00", "ซื้อของฝาก La Rinascente", "shop", "La Rinascente Roma Via del Tritone", 100, 41.9028, 12.486),
    euro("15:00", "ไปสนามบินฟีอูมีชีโน", "travel", "Rome Fiumicino Airport", 14, 41.8003, 12.2389),
  ]),
];

const chiangMai = () => [
  day("ดอยสุเทพ · นิมมาน", [
    act("09:00", "วัดพระธาตุดอยสุเทพ", "sight", "Wat Phra That Doi Suthep, Chiang Mai", 50, 18.8049, 98.9216),
    act("12:00", "กินข้าวซอย", "food", "Khao Soi Mae Sai, Chiang Mai", 80, 18.7997, 98.975),
    act("15:00", "คาเฟ่ Ristr8to นิมมาน", "cafe", "Ristr8to Lab, Chiang Mai", 120, 18.797, 98.9677),
  ]),
  day("เมืองเก่า", [
    act("10:00", "วัดเจดีย์หลวง", "sight", "Wat Chedi Luang, Chiang Mai", 50, 18.787, 98.9865),
    act("13:00", "ช้อปตลาดวโรรส", "shop", "Warorot Market, Chiang Mai", 300, 18.7903, 99.0007),
    act("18:00", "ถนนคนเดินวัวลาย (วันเสาร์)", "shop", "Wua Lai Walking Street, Chiang Mai", 200, 18.7804, 98.9867),
  ]),
  day("แม่ริม", [
    act("09:30", "สวนพฤกษศาสตร์ฯ", "sight", "Queen Sirikit Botanic Garden, Chiang Mai", 100, 18.8969, 98.8622),
    act("13:00", "ม่อนแจ่ม กินข้าวชมวิว", "food", "Mon Jam, Chiang Mai", 150, 18.936, 98.822),
  ]),
];

const krabi = () => [
  day("อ่าวนาง · ไร่เลย์", [
    act("09:30", "สนามบินกระบี่ → อ่าวนาง", "travel", "Krabi International Airport", 150, 8.0991, 98.9862),
    act("11:30", "หาดอ่าวนาง", "sight", "Ao Nang Beach, Krabi", 0, 8.0322, 98.8226),
    act("13:00", "นั่งเรือไปหาดไร่เลย์", "sight", "Railay Beach, Krabi", 200, 8.0109, 98.8371),
    act("19:00", "ถนนคนเดินกระบี่", "shop", "Krabi Walking Street", 300, 8.0628, 98.9165),
  ]),
  day("กระบี่ทาวน์ · วันกลับ", [
    act("09:00", "วัดแก้วโกรวาราม", "sight", "Wat Kaew Korawaram, Krabi", 0, 8.0643, 98.9188),
    act("11:30", "กลางวันร้านโกตุง", "food", "Kotung Restaurant, Krabi", 250, 8.0617, 98.919),
    act("14:00", "ไปสนามบินกระบี่", "travel", "Krabi International Airport", 150, 8.0991, 98.9862),
  ]),
];

export function demoTrips(owner: Username): Trip[] {
  const team = (...others: string[]) => [...new Set([owner, ...others])];
  const prefs = (names: string[], budgetThb: number): Record<string, Preference> =>
    Object.fromEntries(names.map((n) => [n, { budgetThb, styles: ["อาหารเด็ด", "คาเฟ่"], wishes: "" }]));
  const spend = (kind: Expense["kind"], title: string, amount: number, paidBy: Username | null, sharedBy: Username[]): Expense =>
    ({ id: newId(), kind, title, amount, paidBy, sharedBy });
  const own = (kind: Expense["kind"], title: string, amount: number): Expense =>
    ({ id: newId(), kind, title, amount, paidBy: owner, sharedBy: [owner], personal: true });
  const list = (rows: [group: string, text: string, done: boolean, assignee?: Username][]): ChecklistItem[] =>
    rows.map(([group, text, done, assignee]) => ({ id: newId(), group, text, done, assignee }));

  const solo = team();
  const gang = team("bow", "ploy", "beam", "fah");
  const family = team("คุณพ่อ", "คุณแม่");

  const rome = italy();
  rome[0].votes = family;
  rome[1].votes = family;
  rome[2].votes = family.filter((m) => m !== owner);
  const north = chiangMai();
  north[0].votes = gang;
  north[1].votes = gang.filter((m) => m !== owner);
  const south = krabi();
  south.forEach((d) => (d.votes = solo));

  const trip = (name: string, destination: string, startDate: string, endDate: string, members: Username[], budget: number, days: DayPlan[], checklist: ChecklistItem[], expenses: Expense[]): Trip =>
    withBookingItems({ id: newId() + newId(), name, destination, startDate, endDate, ownerUsername: owner, memberUsernames: members, preferences: prefs(members, budget), days, checklist, expenses, createdAt: new Date().toISOString() });

  return [
    trip(DEMO_NAMES[0], "อิตาลี", "2027-12-23", "2027-12-27", family, 100000, rome, list([
      ["เอกสาร", "พาสปอร์ต + วีซ่าเชงเก้น", true, owner],
      ["เอกสาร", "ประกันเดินทาง", true, "คุณแม่"],
      ["จองล่วงหน้า", "ตั๋วพิพิธภัณฑ์วาติกัน", false, "คุณพ่อ"],
      ["ของใช้", "เสื้อกันหนาว", false, owner],
    ]), [
      spend("flight", "ตั๋วบินไป-กลับ 3 คน", 144000, "คุณพ่อ", family),
      spend("stay", "โรงแรมในโรม 4 คืน", 48000, "คุณแม่", family),
      spend("other", "ดินเนอร์คืนก่อนคริสต์มาส", 7200, "คุณแม่", family),
      own("other", "ของฝากเพื่อน", 3000),
    ]),
    trip(DEMO_NAMES[1], "เชียงใหม่", "2027-03-19", "2027-03-21", gang, 20000, north, list([
      ["เอกสาร", "บัตรประชาชน", true],
      ["จองล่วงหน้า", "จองรถตู้", true, "beam"],
      ["จองล่วงหน้า", "จองโฮสเทล", true, owner],
      ["ของใช้", "ลำโพง", false, "fah"],
      ["ของใช้", "ยาสามัญ", false, "bow"],
    ]), [
      spend("flight", "ตั๋วบินไป-กลับ 5 คน", 12000, "ploy", gang),
      spend("stay", "โฮสเทล 2 คืน", 4000, owner, gang),
      spend("other", "ค่าเช่ารถตู้", 3600, "beam", gang),
      spend("other", "ค่าน้ำมัน", 900, "fah", gang),
      spend("other", "ค่ารถแดง", 300, "bow", gang),
      own("other", "ขนมของฉัน", 250),
      own("other", "ของฝาก", 400),
    ]),
    trip(DEMO_NAMES[2], "กระบี่", "2027-03-13", "2027-03-14", solo, 5000, south, list([
      ["เอกสาร", "บัตรประชาชน", false, owner],
      ["จองล่วงหน้า", "จองโฮสเทล", true, owner],
      ["ของใช้", "ครีมกันแดด", false, owner],
    ]), [
      own("flight", "ตั๋วบินไป-กลับ (จ่ายแล้ว)", 2200),
      own("stay", "โฮสเทลอ่าวนาง 1 คืน", 500),
      own("other", "ของฝาก", 300),
    ]),
  ];
}
