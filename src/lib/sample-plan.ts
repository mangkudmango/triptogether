import { newId } from "@/lib/trip";
import type { Activity, DayPlan, Price } from "@/lib/types";

const eur = (amount: number, thbEstimate: number): Price => ({ amount, currency: "EUR", thbEstimate });
const free: Price = { amount: 0, currency: "EUR", thbEstimate: 0 };
const act = (time: string, title: string, mapsQuery: string, price: Price | null, lat: number, lng: number, extra: Partial<Activity> = {}): Activity =>
  ({ id: newId(), time, title, mapsQuery, price, lat, lng, ...extra });

function italy(): DayPlan[] {
  return [
    { id: newId(), city: "โรม", votes: [], activities: [
      act("08:00", "ฝากกระเป๋า · โรงแรม Artemide", "Hotel Artemide, Via Nazionale 22, Rome", null, 41.9008, 12.4937, { category: "travel", note: "พัก 2 คืน เช็กอินช่วงบ่าย", phone: "+3906489911", address: "Via Nazionale, 22, 00184 Roma" }),
      act("09:00", "โคลอสเซียม", "Colosseum, Rome", eur(18, 700), 41.8902, 12.4922, { note: "จองตั๋วล่วงหน้า", phone: "+390639967700", hours: "08:30 – 19:00", address: "Piazza del Colosseo, 1, Roma" }),
      act("12:00", "กลางวัน · ย่านมอนติ", "Monti, Rome", eur(18, 700), 41.8953, 12.4935),
      act("14:00", "น้ำพุเทรวี + บันไดสเปน", "Trevi Fountain, Rome", free, 41.9009, 12.4833, { note: "เดินเล่น" }),
      act("19:00", "มื้อค่ำ · ทราสเตเวเร", "Trastevere, Rome", eur(20, 780), 41.8897, 12.4694),
    ] },
    { id: newId(), city: "วาติกัน · โรม", votes: [], activities: [
      act("09:00", "พิพิธภัณฑ์วาติกัน", "Vatican Museums", eur(20, 780), 41.9065, 12.4536, { note: "จองตั๋วล่วงหน้า" }),
      act("13:00", "มหาวิหารเซนต์ปีเตอร์", "St. Peter's Basilica", free, 41.9022, 12.4539, { note: "แต่งกายสุภาพ" }),
      act("15:30", "คาเฟ่ Sant'Eustachio", "Sant'Eustachio Il Caffe, Rome", eur(5, 200), 41.89825, 12.47543, { category: "cafe", note: "ร้านกาแฟเก่าแก่ใกล้แพนธีออน", phone: "+390668802048", hours: "ประมาณ 07:30 – 01:00", address: "Piazza di Sant'Eustachio, 82, Roma" }),
      act("17:00", "ช้อปปิ้งถนน Via del Corso", "Via del Corso, Rome", null, 41.903, 12.4797, { category: "shop", note: "เดินเลือกซื้อของ" }),
    ] },
    { id: newId(), city: "ฟลอเรนซ์", votes: [], activities: [
      act("10:00", "ดูโอโมฟลอเรนซ์", "Florence Cathedral", eur(30, 1170), 43.7731, 11.256),
      act("14:00", "หอศิลป์อุฟฟีซี", "Uffizi Gallery", eur(25, 970), 43.7678, 11.2553, { note: "จองตั๋วล่วงหน้า" }),
      act("18:00", "สะพานเวคคิโอ", "Ponte Vecchio", free, 43.768, 11.2531),
    ] },
  ];
}

/** แผนตัวอย่างเมื่อยังไม่มี AI key — อิตาลีมีข้อมูลจริง ที่อื่นเป็นโครงเปล่าให้แก้ */
export function makeSamplePlan(destination: string, dayCount: number): DayPlan[] {
  const isItaly = /อิตาลี|โรม|italy|rome/i.test(destination);
  const base = italy();
  return Array.from({ length: dayCount }, (_, i) => {
    if (isItaly && base[i]) return base[i];
    const slot = (time: string, title: string, q: string): Activity => ({ id: newId(), time, title, price: null, mapsQuery: `${q} ${destination}` });
    return { id: newId(), city: destination, votes: [], activities: [
      slot("09:00", "ที่เที่ยวช่วงเช้า (ตัวอย่าง)", "ที่เที่ยว"),
      slot("12:00", "ร้านอาหารกลางวัน (ตัวอย่าง)", "ร้านอาหาร"),
      slot("15:00", "คาเฟ่ / เดินเล่น (ตัวอย่าง)", "คาเฟ่"),
    ] };
  });
}
