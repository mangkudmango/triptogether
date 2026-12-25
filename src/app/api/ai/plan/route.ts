import { makeSamplePlan } from "@/lib/sample-plan";
import { newId } from "@/lib/trip";
import type { DayPlan } from "@/lib/types";

export const maxDuration = 60;

interface Brief {
  destination: string;
  dayCount: number | null;
  budgetThb: number | null;
  styles: string[];
  wishes: string;
  accessCode: string;
}

const SYSTEM = `คุณเป็นผู้ช่วยวางแผนเที่ยว ตอบเป็น JSON อย่างเดียว รูปแบบ:
{"days":[{"city":"","activities":[{"time":"09:00","title":"","category":"sight|food|cafe|shop|travel","note":"","mapsQuery":"ชื่อสถานที่ภาษาอังกฤษ, เมือง","price":{"amount":0,"currency":"EUR","thbEstimate":0}}]}]}
ราคาเป็นต่อคน สกุลท้องถิ่น ถ้าไม่แน่ใจให้ price เป็น null ห้ามแต่งเบอร์โทรหรือเวลาเปิดปิด วันละ 3-5 กิจกรรม ชื่อกิจกรรมเป็นภาษาไทย`;

function parsePlan(text: string): DayPlan[] {
  const data = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  const days: DayPlan[] = data.days.map((d: DayPlan) => ({
    id: newId(),
    city: String(d.city),
    votes: [],
    activities: d.activities.map((a) => ({
      id: newId(),
      time: String(a.time),
      title: String(a.title),
      category: a.category,
      note: a.note ? String(a.note) : undefined,
      mapsQuery: String(a.mapsQuery || a.title),
      price: a.price && Number.isFinite(a.price.thbEstimate) && /^[A-Z]{3}$/.test(a.price.currency) ? a.price : null,
    })),
  }));
  if (days.length === 0) throw new Error("empty plan");
  return days;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Partial<Brief> | null;
  if (!body || typeof body.destination !== "string" || !body.destination.trim()) {
    return Response.json({ error: "ต้องระบุจุดหมาย" }, { status: 400 });
  }
  const destination = body.destination.trim().slice(0, 100);
  const dayCount = body.dayCount ? Math.min(Math.max(Math.trunc(body.dayCount), 1), 14) : null;
  const sample = (reason: string) => Response.json({ source: "sample", reason, days: makeSamplePlan(destination, dayCount ?? 3) });

  // เรียก AI จริงเมื่อมีทั้ง key และรหัสกลุ่ม กันคนนอกใช้เครดิตของคุณ
  const { ANTHROPIC_API_KEY: key, AI_ACCESS_CODE: code } = process.env;
  if (!key || !code) return sample("ยังไม่ได้ตั้งค่า AI");
  if (body.accessCode !== code) return sample("รหัสกลุ่มไม่ถูกต้อง");

  try {
    const brief = {
      destination,
      days: dayCount ?? "ช่วยเลือกจำนวนวันที่เหมาะสม (ไม่เกิน 14)",
      budgetPerPersonThb: body.budgetThb ?? null,
      styles: (body.styles ?? []).slice(0, 10),
      wishes: String(body.wishes ?? "").slice(0, 500),
    };
    const res = await fetch(`${process.env.ANTHROPIC_BASE_URL ?? "https://api.anthropic.com"}/v1/messages`, {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.AI_MODEL || "claude-haiku-5-5", max_tokens: 8000, system: SYSTEM, messages: [{ role: "user", content: JSON.stringify(brief) }] }),
      signal: AbortSignal.timeout(55_000),
    });
    if (!res.ok) throw new Error(`AI ${res.status}`);
    const data = (await res.json()) as { content: { type: string; text?: string }[] };
    const text = data.content.filter((c) => c.type === "text").map((c) => c.text).join("");
    return Response.json({ source: "ai", days: parsePlan(text) });
  } catch (error) {
    console.error(error);
    return sample("เรียก AI ไม่สำเร็จ");
  }
}
