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

export async function registerLocalUser(username: Username) {
  // ครั้งแรกของเบราว์เซอร์นี้: ใส่ทริปตัวอย่างให้คนแรกที่เข้าใช้
  const db = read() ?? { users: [], trips: sampleTrips(username) };
  const sampleMembers = db.trips.flatMap((t) => t.memberUsernames);
  db.users = [...new Set([...db.users, ...sampleMembers, username])];
  write(db);
}

export const localRepository: TripRepository = {
  async userExists(username) {
    return read()?.users.includes(username) ?? false;
  },
  async listTrips(username) {
    if (!read()) await registerLocalUser(username);
    return (read()?.trips ?? []).filter((t) => t.memberUsernames.includes(username));
  },
  async getTrip(id) {
    return read()?.trips.find((t) => t.id === id) ?? null;
  },
  async createTrip(trip, actor) {
    const db = read() ?? { users: [actor], trips: [] };
    if (!canEditTrip(trip, actor)) throw new Error("ไม่มีสิทธิ์สร้างทริปนี้");
    db.trips = [...db.trips, trip];
    write(db);
  },
  async deleteTrip(id, actor) {
    const db = read();
    if (!db || db.trips.find((t) => t.id === id)?.ownerUsername !== actor) throw new Error("ลบได้เฉพาะเจ้าของทริป");
    db.trips = db.trips.filter((t) => t.id !== id);
    write(db);
  },
  async updateTrip(id, change, actor) {
    const db = read();
    const existing = db?.trips.find((t) => t.id === id);
    if (!db || !existing || !canEditTrip(existing, actor)) throw new Error("ไม่มีสิทธิ์แก้ไขทริปนี้");
    const next = change(existing);
    db.trips = db.trips.map((t) => (t.id === id ? next : t));
    write(db);
    return next;
  },
};
