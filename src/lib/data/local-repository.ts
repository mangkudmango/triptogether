import type { Trip, Username } from "@/lib/types";
import { canEditTrip, type TripRepository } from "./repository";
import { sampleTrips } from "./sample-trips";

const KEY = "triptogether:db:v4";

interface Db {
  users: Username[];
  trips: Trip[];
}

function read(): Db | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Db) : null;
  } catch {
    return null;
  }
}

function write(db: Db) {
  window.localStorage.setItem(KEY, JSON.stringify(db));
}

export const localRepository: TripRepository = {
  async registerUser(username) {
    // ครั้งแรกของเบราว์เซอร์นี้: ใส่ทริปตัวอย่างให้คนแรกที่เข้าใช้
    const db = read() ?? { users: [], trips: sampleTrips(username) };
    const sampleMembers = db.trips.flatMap((t) => t.memberUsernames);
    db.users = [...new Set([...db.users, ...sampleMembers, username])];
    write(db);
  },
  async listUsers() {
    return read()?.users ?? [];
  },
  async listTrips(username) {
    if (!read()) await localRepository.registerUser(username);
    return (read()?.trips ?? []).filter((t) => t.memberUsernames.includes(username));
  },
  async getTrip(id) {
    return read()?.trips.find((t) => t.id === id) ?? null;
  },
  async saveTrip(trip, actor) {
    const db = read() ?? { users: [actor], trips: [] };
    const existing = db.trips.find((t) => t.id === trip.id);
    if (!canEditTrip(existing ?? trip, actor)) throw new Error("ไม่มีสิทธิ์แก้ไขทริปนี้");
    db.trips = existing ? db.trips.map((t) => (t.id === trip.id ? trip : t)) : [...db.trips, trip];
    write(db);
  },
};
