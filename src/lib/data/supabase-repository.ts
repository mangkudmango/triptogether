import type { SupabaseClient } from "@supabase/supabase-js";
import type { Trip } from "@/lib/types";
import type { TripRepository } from "./repository";

export function supabaseRepository(db: SupabaseClient): TripRepository {
  async function row(id: string) {
    const { data, error } = await db.from("trips").select("data, version").eq("id", id).maybeSingle();
    if (error) throw error;
    return data as { data: Trip; version: number } | null;
  }
  return {
    async userExists(username) {
      const { data, error } = await db.rpc("username_exists", { name: username });
      if (error) throw error;
      return data === true;
    },
    async listTrips() {
      // RLS ส่งกลับเฉพาะทริปที่ผู้ใช้เป็นสมาชิก
      const { data, error } = await db.from("trips").select("data").order("created_at");
      if (error) throw error;
      return (data as { data: Trip }[]).map((r) => r.data);
    },
    async getTrip(id) {
      return (await row(id))?.data ?? null;
    },
    async createTrip(trip) {
      const { error } = await db.from("trips").insert({ id: trip.id, data: trip });
      if (error) throw error;
    },
    async deleteTrip(id) {
      const { data, error } = await db.from("trips").delete().eq("id", id).select("id");
      if (error) throw error;
      if (!data.length) throw new Error("ลบไม่ได้");
    },
    async updateTrip(id, change) {
      // ถ้ามีคนแก้ตัดหน้า (version เปลี่ยน) ให้อ่านใหม่แล้วใส่การแก้ไขซ้ำ
      for (let attempt = 0; attempt < 5; attempt++) {
        const current = await row(id);
        if (!current) throw new Error("ไม่พบทริปนี้");
        const next = change(current.data);
        const { data, error } = await db.from("trips").update({ data: next }).eq("id", id).eq("version", current.version).select("id");
        if (error) throw error;
        if (data.length) return next;
      }
      throw new Error("มีคนแก้พร้อมกันหลายคน ลองอีกครั้ง");
    },
  };
}
