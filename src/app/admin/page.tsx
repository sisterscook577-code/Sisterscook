import type { Metadata } from "next";
import { ListeCommandes } from "@/components/admin/ListeCommandes";

export const metadata: Metadata = { title: "Commandes" };

export default function PageAdmin() {
  return <ListeCommandes />;
}
