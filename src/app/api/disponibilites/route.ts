import { connection } from "next/server";
import { datesBloquees } from "@/lib/supabase";

/** Dates où la boutique ne prend plus de commande (aucune autre information n'est exposée). */
export async function GET() {
  await connection();
  return Response.json({ datesBloquees: await datesBloquees() }, { headers: { "Cache-Control": "no-store" } });
}
