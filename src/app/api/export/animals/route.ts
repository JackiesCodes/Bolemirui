import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { toCsv } from "@/lib/csv";

export async function GET() {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { data: animals } = await supabase
    .from("animals")
    .select("tag_id, species, breed, sex, dob, status, location, purchase_price, sale_price, notes")
    .eq("farm_id", farm.id)
    .order("tag_id");

  const csv = toCsv(animals ?? [], [
    "tag_id",
    "species",
    "breed",
    "sex",
    "dob",
    "status",
    "location",
    "purchase_price",
    "sale_price",
    "notes",
  ]);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="bolemirui-animals-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
