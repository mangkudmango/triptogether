"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUsername } from "@/lib/session";

export function RequireUser({ children }: { children: (username: string) => React.ReactNode }) {
  const username = useUsername();
  const router = useRouter();

  useEffect(() => {
    if (username === null) router.replace("/login");
  }, [username, router]);

  if (!username) return <p className="p-6 text-sm text-muted-foreground">กำลังโหลด…</p>;
  return <>{children(username)}</>;
}
