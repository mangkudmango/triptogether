import type { Trip, Username } from "@/lib/types";

/**
 * สัญญากลางของชั้นข้อมูล หน้าจอเรียกผ่าน interface นี้เท่านั้น
 * จะย้ายไป Supabase ให้เขียน SupabaseRepository แล้วสลับใน ./index.ts
 * (ทุกเมธอดเป็น async ตั้งแต่แรก จึงไม่ต้องแก้หน้าจอ)
 */
export interface TripRepository {
  registerUser(username: Username): Promise<void>;
  listUsers(): Promise<Username[]>;
  listTrips(username: Username): Promise<Trip[]>;
  getTrip(id: string): Promise<Trip | null>;
  saveTrip(trip: Trip, actor: Username): Promise<void>;
}

export function canEditTrip(trip: Trip, username: Username | null): boolean {
  return username !== null && trip.memberUsernames.includes(username);
}
