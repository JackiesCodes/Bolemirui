"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import type { TxnType } from "@/lib/supabase/database.types";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function num(formData: FormData, key: string) {
  const v = str(formData, key);
  return v === null ? null : Number(v);
}

export async function createTransaction(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { error } = await supabase.from("financial_transactions").insert({
    farm_id: farm.id,
    txn_type: str(formData, "txn_type") as TxnType,
    category: str(formData, "category")!,
    amount: num(formData, "amount")!,
    date: str(formData, "date") ?? new Date().toISOString().slice(0, 10),
    animal_id: str(formData, "animal_id"),
    description: str(formData, "description"),
  });

  if (error) throw new Error(error.message);

  revalidatePath("/finances");
  revalidatePath("/dashboard");
}
