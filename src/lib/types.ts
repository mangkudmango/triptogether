export type Username = string;

export interface Price {
  amount: number; // 0 = ฟรี (ราคาต่อคน)
  currency: string; // ISO 4217 เช่น EUR
  thbEstimate: number;
}

export type Category = "sight" | "food" | "cafe" | "shop" | "travel";

export interface Activity {
  id: string;
  category?: Category; // ไม่ระบุ = เดาจากชื่อ
  time: string;
  title: string;
  note?: string;
  price: Price | null; // null = ยังไม่ระบุราคา
  mapsQuery: string;
  lat?: number;
  lng?: number;
  phone?: string;
  hours?: string;
  address?: string;
}

export interface DayPlan {
  id: string;
  city: string;
  activities: Activity[];
  votes: Username[];
}

export interface Preference {
  budgetThb: number | null; // งบต่อคน
  styles: string[];
  wishes: string;
}

export interface ChecklistItem {
  id: string;
  group: string;
  text: string;
  done: boolean;
  assignee?: Username;
}

export interface Expense {
  id: string;
  kind: "flight" | "stay" | "other";
  title: string;
  amount: number; // บาท ยอดรวมทั้งกลุ่ม
  paidBy: Username | null; // null = ยังไม่ได้จ่าย
  sharedBy: Username[];
  personal?: boolean; // จดของตัวเอง แอปแสดงให้เจ้าของเห็นคนเดียว
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string | null; // YYYY-MM-DD, null = ยังไม่กำหนดวัน
  endDate: string | null;
  ownerUsername: Username;
  memberUsernames: Username[];
  preferences: Record<Username, Preference>;
  days: DayPlan[];
  checklist: ChecklistItem[];
  expenses?: Expense[];
  inviteCode?: string; // ใครมีลิงก์ที่มีรหัสนี้ เข้าร่วมทริปได้
  planNote?: string; // มีค่าเมื่อแผนเป็นตัวอย่าง ไม่ได้มาจาก AI
  createdAt: string;
}
