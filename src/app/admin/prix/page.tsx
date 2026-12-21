import type { Metadata } from "next";
import { GrillePrix } from "@/components/admin/GrillePrix";

export const metadata: Metadata = { title: "Prix" };

export default function Page() {
  return <GrillePrix />;
}
