import type { Metadata } from "next";
import { Reglages } from "@/components/admin/Reglages";

export const metadata: Metadata = { title: "Réglages" };

export default function Page() {
  return <Reglages />;
}
