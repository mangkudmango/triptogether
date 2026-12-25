"use client";

import { useEffect } from "react";
import { applyTheme, savedTheme } from "@/lib/theme";

export function ThemeLoader() {
  useEffect(() => applyTheme(savedTheme()), []);
  return null;
}
