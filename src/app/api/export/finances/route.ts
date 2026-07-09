import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { toCsv } from "@/lib/csv";

export async function GET() {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { data: txns } = await supabase
    .from("financial_transactions")
    .select("date, txn_type, category, amount, description, animals(tag_id)")
    .eq("farm_id", farm.id)
    .order("date");

  const rows = (txns ?? []).map((t) => ({
    date: t.date,
    txn_type: t.txn_type,
    category: t.category,
    amount: t.amount,
    animal_tag: (t.animals as unknown as { tag_id: string } | null)?.tag_id ?? "",
    description: t.description ?? "",
  }));

  const csv = toCsv(rows, ["date", "txn_type", "category", "amount", "animal_tag", "description"]);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="bolemirui-finances-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
