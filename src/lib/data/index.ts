import { localRepository } from "./local-repository";
import type { TripRepository } from "./repository";

// จุดเดียวที่ต้องแก้เมื่อเปลี่ยนฐานข้อมูล
export const repo: TripRepository = localRepository;
export { canEditTrip } from "./repository";
