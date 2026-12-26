import type { Metadata } from "next";
import SetlistContent from "./SetlistContent";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// The songs come from /api/library in the browser, so this page stays small.
export default function SetlistPage() {
  return (
    <div style={{ minHeight: "100vh" }}>
      <SetlistContent />
      <BottomNav />
    </div>
  );
}
