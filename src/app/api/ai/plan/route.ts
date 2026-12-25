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

/** ใช้ Gemini ถ้ามี key ของ Gemini ไม่งั้นใช้ Anthropic แล้วคืนแผนที่อ่านได้ */
async function askAi(prompt: string): Promise<DayPlan[]> {
  const { GEMINI_API_KEY, ANTHROPIC_API_KEY, AI_MODEL } = process.env;
  const deadline = Date.now() + 55_000;

  if (GEMINI_API_KEY) {
    const base = process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com";
    // รุ่นหลักไม่ว่าง ช้า หรือตอบผิดรูปแบบ ให้ลองรุ่นสำรองที่ใช้ฟรีได้เหมือนกัน
    const models = [...new Set([process.env.GEMINI_MODEL || "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"])];
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });
    let failure: unknown;
    for (const [i, model] of models.entries()) {
      const left = deadline - Date.now();
      if (left < 3_000) break;
      try {
        // รุ่นที่ไม่ใช่ตัวสุดท้ายรอได้ไม่เกิน 30 วินาที จะได้เหลือเวลาให้ตัวสำรอง
        const res = await fetch(`${base}/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "x-goog-api-key": GEMINI_API_KEY, "content-type": "application/json" },
          body,
          signal: AbortSignal.timeout(i === models.length - 1 ? left : Math.min(left, 30_000)),
        });
        if (!res.ok) {
          failure = new Error(`AI ${res.status}`);
          console.warn(`Gemini ${model}: ${res.status}`);
          if ([404, 429, 500, 503].includes(res.status)) continue;
          break;
        }
        const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
        return parsePlan((data.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join(""));
      } catch (error) {
        failure = error;
        console.warn(`Gemini ${model}:`, error);
      }
    }
    throw failure;
  }

  const signal = AbortSignal.timeout(55_000);
  const res = await fetch(`${process.env.ANTHROPIC_BASE_URL ?? "https://api.anthropic.com"}/v1/messages`, {
    method: "POST",
    headers: { "x-api-key": ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: AI_MODEL || "claude-haiku-5-5", max_tokens: 8000, system: SYSTEM, messages: [{ role: "user", content: prompt }] }),
    signal,
  });
  if (!res.ok) throw new Error(`AI ${res.status}`);
  const data = (await res.json()) as { content: { type: string; text?: string }[] };
  return parsePlan(data.content.filter((c) => c.type === "text").map((c) => c.text).join(""));
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Partial<Brief> | null;
  if (!body || typeof body.destination !== "string" || !body.destination.trim()) {
    return Response.json({ error: "ต้องระบุสถานที่ที่จะไป" }, { status: 400 });
  }
  const destination = body.destination.trim().slice(0, 100);
  const dayCount = body.dayCount ? Math.min(Math.max(Math.trunc(body.dayCount), 1), 14) : null;
  const sample = (reason: string) => Response.json({ source: "sample", reason, days: makeSamplePlan(destination, dayCount ?? 3) });

  // เรียก AI จริงเมื่อมีทั้ง key และรหัสกลุ่ม กันคนนอกใช้เครดิตของคุณ
  const { GEMINI_API_KEY, ANTHROPIC_API_KEY, AI_ACCESS_CODE: code } = process.env;
  if (!(GEMINI_API_KEY || ANTHROPIC_API_KEY) || !code) return sample("ยังไม่ได้ตั้งค่า AI");
  if (body.accessCode !== code) return sample("รหัสเปิดใช้ AI ไม่ถูกต้อง");

  try {
    const brief = {
      destination,
      days: dayCount ?? "ช่วยเลือกจำนวนวันที่เหมาะสม (ไม่เกิน 14)",
      budgetPerPersonThb: body.budgetThb ?? null,
      styles: (body.styles ?? []).slice(0, 10),
      wishes: String(body.wishes ?? "").slice(0, 500),
    };
    return Response.json({ source: "ai", days: await askAi(JSON.stringify(brief)) });
  } catch (error) {
    console.error(error);
    return sample(`เรียก AI ไม่สำเร็จ${error instanceof Error && error.message.startsWith("AI ") ? ` (${error.message})` : ""}`);
  }
}
