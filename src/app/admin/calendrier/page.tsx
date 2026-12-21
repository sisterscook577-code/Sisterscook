import type { Metadata } from "next";
import { Calendrier } from "@/components/admin/Calendrier";

export const metadata: Metadata = { title: "Calendrier" };

export default function Page() {
  return <Calendrier />;
}
