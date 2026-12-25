import type { Metadata, Viewport } from "next";
import "@fontsource/noto-sans-thai/400.css";
import "@fontsource/noto-sans-thai/500.css";
import "@fontsource/noto-sans-thai/600.css";
import "@fontsource/noto-sans-thai/700.css";
import "@fontsource/noto-sans-thai/800.css";
import "@fontsource/poppins/800.css";
import "./globals.css";
import { ThemeLoader } from "@/components/theme-loader";

export const metadata: Metadata = {
  title: "TripTogether",
  description: "วางแผนทริปกับเพื่อน ๆ ในที่เดียว",
};

export const viewport: Viewport = { themeColor: "#7C5CFC" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className="font-sans antialiased">
        <ThemeLoader />
        <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-background">{children}</div>
      </body>
    </html>
  );
}
