"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import type { FeedLogType } from "@/lib/supabase/database.types";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function num(formData: FormData, key: string) {
  const v = str(formData, key);
  return v === null ? null : Number(v);
}

export async function createFeedItem(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { error } = await supabase.from("feed_items").insert({
    farm_id: farm.id,
    name: str(formData, "name")!,
    type: str(formData, "type"),
    quantity_on_hand: num(formData, "quantity_on_hand") ?? 0,
    unit: str(formData, "unit") ?? "kg",
    low_stock_threshold: num(formData, "low_stock_threshold"),
  });

  if (error) throw new Error(error.message);
  revalidatePath("/feed");
}

export async function createFeedLog(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const feedItemId = str(formData, "feed_item_id")!;
  const logType = str(formData, "log_type") as FeedLogType;
  const quantity = num(formData, "quantity")!;
  const cost = num(formData, "cost");
  const date = str(formData, "date") ?? new Date().toISOString().slice(0, 10);

  const { data: item } = await supabase.from("feed_items").select("quantity_on_hand, name").eq("id", feedItemId).single();
  if (!item) throw new Error("Feed item not found");

  const delta = logType === "purchase" ? quantity : -quantity;
  const newQuantity = Math.max(0, Number(item.quantity_on_hand) + delta);

  const { error: logError } = await supabase.from("feed_logs").insert({
    farm_id: farm.id,
    feed_item_id: feedItemId,
    log_type: logType,
    quantity,
    date,
    animal_id: str(formData, "animal_id"),
    batch_id: str(formData, "batch_id"),
    group_name: str(formData, "group_name"),
    cost,
    supplier: str(formData, "supplier"),
    notes: str(formData, "notes"),
  });
  if (logError) throw new Error(logError.message);

  const { error: updateError } = await supabase
    .from("feed_items")
    .update({ quantity_on_hand: newQuantity })
    .eq("id", feedItemId);
  if (updateError) throw new Error(updateError.message);

  if (logType === "purchase" && cost) {
    await supabase.from("financial_transactions").insert({
      farm_id: farm.id,
      txn_type: "expense",
      category: "Feed",
      amount: cost,
      date,
      description: `${item.name} purchase (${quantity})`,
    });
  }

  revalidatePath("/feed");
  revalidatePath("/finances");
  revalidatePath("/dashboard");
}

export async function createEquipmentItem(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();
  const { error } = await supabase.from("equipment_items").insert({
    farm_id: farm.id,
    name: str(formData, "name")!,
    quantity: num(formData, "quantity") ?? 1,
    notes: str(formData, "notes"),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/feed");
}
