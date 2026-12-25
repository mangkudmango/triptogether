import { newId, withBookingItems } from "@/lib/trip";
import type { Activity, Category, ChecklistItem, DayPlan, Expense, Preference, Trip, Username } from "@/lib/types";

/** ทริปตัวอย่างสำหรับพรีเซนต์ ราคาเป็นค่าสมมติโดยประมาณ แต่ละทริปโชว์ฟีเจอร์ต่างกัน */
export const DEMO_NAMES = ["ทริปสุดหรู ณ วาติกัน", "เชียงใหม่ปิดเทอมกับแก๊งเพื่อน", "เที่ยววันหยุดสิ้นปี คริสต์มาส"];

const act = (time: string, title: string, category: Category, mapsQuery: string, baht: number, lat: number, lng: number): Activity =>
  ({ id: newId(), time, title, category, mapsQuery, lat, lng, price: { amount: baht, currency: "THB", thbEstimate: baht } });
const day = (city: string, activities: Activity[]): DayPlan => ({ id: newId(), city, votes: [], activities });

const euro = (time: string, title: string, category: Category, mapsQuery: string, amount: number, lat: number, lng: number): Activity =>
  ({ id: newId(), time, title, category, mapsQuery, lat, lng, price: { amount, currency: "EUR", thbEstimate: amount * 39 } });

const italy = () => [
  day("โรม", [
    euro("10:00", "โคลอสเซียม", "sight", "Colosseum, Rome", 18, 41.8902, 12.4922),
    euro("13:00", "กลางวันย่านมอนติ", "food", "Monti, Rome", 40, 41.8953, 12.4935),
    euro("16:00", "น้ำพุเทรวี", "sight", "Trevi Fountain, Rome", 0, 41.9009, 12.4833),
    euro("19:30", "ดินเนอร์หรูวิวเมือง", "food", "La Pergola, Rome", 320, 41.9189, 12.4463),
  ]),
  day("นครวาติกัน", [
    euro("09:00", "พิพิธภัณฑ์วาติกัน + โบสถ์น้อยซิสทีน", "sight", "Vatican Museums", 25, 41.9065, 12.4536),
    euro("13:00", "มหาวิหารเซนต์ปีเตอร์", "sight", "St. Peter's Basilica", 0, 41.9022, 12.4539),
    euro("15:30", "คาเฟ่ Sant'Eustachio", "cafe", "Sant'Eustachio Il Caffe, Rome", 8, 41.8983, 12.4754),
    euro("17:00", "ช้อปปิ้งถนน Via Condotti", "shop", "Via Condotti, Rome", 250, 41.9055, 12.4808),
  ]),
  day("ฟลอเรนซ์", [
    euro("08:30", "นั่งรถไฟความเร็วสูงไปฟลอเรนซ์", "travel", "Firenze Santa Maria Novella", 55, 43.7765, 11.248),
    euro("11:00", "ดูโอโมฟลอเรนซ์", "sight", "Florence Cathedral", 30, 43.7731, 11.256),
    euro("14:00", "หอศิลป์อุฟฟีซี", "sight", "Uffizi Gallery", 29, 43.7678, 11.2553),
  ]),
  day("เวนิส", [
    euro("09:00", "นั่งรถไฟไปเวนิส", "travel", "Venezia Santa Lucia", 50, 45.4411, 12.321),
    euro("12:00", "จัตุรัสซานมาร์โก", "sight", "Piazza San Marco, Venice", 0, 45.4342, 12.3388),
    euro("17:00", "ล่องเรือกอนโดลา", "sight", "Gondola Venice Grand Canal", 90, 45.438, 12.3358),
  ]),
  day("โรม · วันกลับ", [
    euro("10:00", "บันไดสเปน", "sight", "Spanish Steps, Rome", 0, 41.906, 12.4828),
    euro("12:00", "ซื้อของฝาก", "shop", "La Rinascente Roma Via del Tritone", 100, 41.9028, 12.486),
    euro("16:00", "ไปสนามบินฟีอูมีชีโน", "travel", "Rome Fiumicino Airport", 14, 41.8003, 12.2389),
  ]),
];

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

const krabi = () => [
  day("กระบี่ทาวน์ · อ่าวนาง", [
    act("10:00", "ถึงสนามบินกระบี่ · รับรถ", "travel", "Krabi International Airport", 0, 8.0991, 98.9862),
    act("12:00", "อาหารทะเลอ่าวนาง", "food", "seafood restaurant Ao Nang Krabi", 500, 8.0323, 98.8233),
    act("18:00", "ถนนคนเดินกระบี่", "shop", "Krabi Walking Street", 300, 8.0628, 98.9165),
  ]),
  day("ไร่เลย์", [
    act("09:00", "นั่งเรือไปหาดไร่เลย์", "sight", "Railay Beach, Krabi", 200, 8.0109, 98.8371),
    act("15:00", "คาเฟ่ริมทะเล", "cafe", "beach cafe Ao Nang Krabi", 180, 8.0323, 98.8233),
  ]),
  day("คลองท่อม · วันกลับ", [
    act("09:30", "สระมรกต", "sight", "Emerald Pool Krabi", 40, 7.9254, 99.2646),
    act("13:00", "กลางวันก่อนกลับ", "food", "restaurant Khlong Thom Krabi", 200, 7.93, 99.14),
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
  rome[0].votes = solo;
  rome[1].votes = solo;
  const north = chiangMai();
  north[0].votes = gang;
  north[1].votes = gang.filter((m) => m !== owner);
  const south = krabi();
  south.forEach((d) => (d.votes = family));

  const trip = (name: string, destination: string, startDate: string, endDate: string, members: Username[], budget: number, days: DayPlan[], checklist: ChecklistItem[], expenses: Expense[]): Trip =>
    withBookingItems({ id: newId() + newId(), name, destination, startDate, endDate, ownerUsername: owner, memberUsernames: members, preferences: prefs(members, budget), days, checklist, expenses, createdAt: new Date().toISOString() });

  return [
    trip(DEMO_NAMES[0], "อิตาลี · วาติกัน", "2027-04-12", "2027-04-16", solo, 250000, rome, list([
      ["เอกสาร", "พาสปอร์ต + วีซ่าเชงเก้น", true, owner],
      ["เอกสาร", "ประกันเดินทาง", true, owner],
      ["จองล่วงหน้า", "ตั๋วพิพิธภัณฑ์วาติกัน", false, owner],
      ["ของใช้", "ชุดสุภาพสำหรับเข้าวาติกัน", false, owner],
    ]), [
      own("flight", "ตั๋วบินชั้นธุรกิจ ไป-กลับ (จ่ายแล้ว)", 110000),
      own("stay", "โรงแรม 5 ดาว 4 คืน (จ่ายแล้ว)", 76000),
      own("other", "ประกันเดินทาง", 1500),
    ]),
    trip(DEMO_NAMES[1], "เชียงใหม่", "2027-03-19", "2027-03-21", gang, 7000, north, list([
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
    trip(DEMO_NAMES[2], "กระบี่", "2026-12-24", "2026-12-26", family, 15000, south, list([
      ["เอกสาร", "บัตรประชาชน", true, "คุณพ่อ"],
      ["จองล่วงหน้า", "จองรีสอร์ต", true, "คุณแม่"],
      ["จองล่วงหน้า", "เช่ารถ", true, "คุณพ่อ"],
      ["ของใช้", "ครีมกันแดด", true, owner],
    ]), [
      spend("flight", "ตั๋วบินไป-กลับ ช่วงปีใหม่", 10500, "คุณพ่อ", family),
      spend("stay", "รีสอร์ตอ่าวนาง 2 คืน", 9000, "คุณแม่", family),
      spend("other", "ดินเนอร์คริสต์มาส", 2400, "คุณพ่อ", family),
      own("other", "ของฝากเพื่อน", 900),
    ]),
  ];
}
