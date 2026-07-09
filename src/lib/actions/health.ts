"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import type { HealthEventType } from "@/lib/supabase/database.types";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function num(formData: FormData, key: string) {
  const v = str(formData, key);
  return v === null ? null : Number(v);
}

export async function createHealthEvent(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const withdrawalDays = num(formData, "withdrawal_days");
  const date = str(formData, "date") ?? new Date().toISOString().slice(0, 10);
  let withdrawalUntil: string | null = null;
  if (withdrawalDays) {
    const d = new Date(date);
    d.setDate(d.getDate() + withdrawalDays);
    withdrawalUntil = d.toISOString().slice(0, 10);
  }

  const { error } = await supabase.from("health_events").insert({
    farm_id: farm.id,
    animal_id: str(formData, "animal_id"),
    batch_id: str(formData, "batch_id"),
    type: str(formData, "type") as HealthEventType,
    date,
    vaccine_name: str(formData, "vaccine_name"),
    next_due_date: str(formData, "next_due_date"),
    medication: str(formData, "medication"),
    dosage: str(formData, "dosage"),
    administered_by: str(formData, "administered_by"),
    withdrawal_days: withdrawalDays,
    withdrawal_until: withdrawalUntil,
    reason: str(formData, "reason"),
    diagnosis: str(formData, "diagnosis"),
    cost: num(formData, "cost"),
    vet_contact: str(formData, "vet_contact"),
    description: str(formData, "description"),
    cause: str(formData, "cause"),
    notes: str(formData, "notes"),
  });

  if (error) throw new Error(error.message);

  const animalId = str(formData, "animal_id");
  if (str(formData, "type") === "death" && animalId) {
    await supabase.from("animals").update({ status: "deceased" }).eq("id", animalId);
    revalidatePath(`/animals/${animalId}`);
  }

  revalidatePath("/health");
  revalidatePath("/dashboard");
}
