import type { Trip, Username } from "@/lib/types";

/** สัญญากลางของชั้นข้อมูล หน้าจอเรียกผ่าน interface นี้เท่านั้น */
export interface TripRepository {
  userExists(username: Username): Promise<boolean>;
  listTrips(username: Username): Promise<Trip[]>;
  getTrip(id: string): Promise<Trip | null>;
  createTrip(trip: Trip, actor: Username): Promise<void>;
  /** อ่านข้อมูลล่าสุด แล้วค่อยใส่การแก้ไข เพื่อไม่ทับของที่เพื่อนเพิ่งแก้ (change ต้องให้ผลเหมือนเดิมเมื่อเรียกซ้ำ) */
  /** ลบได้เฉพาะเจ้าของทริป */
  deleteTrip(id: string, actor: Username): Promise<void>;
  updateTrip(id: string, change: (t: Trip) => Trip, actor: Username): Promise<Trip>;
}

export function canEditTrip(trip: Trip, username: Username | null): boolean {
  return username !== null && trip.memberUsernames.includes(username);
}
