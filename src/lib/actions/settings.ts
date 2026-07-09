"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import type { Species, UnitSystem } from "@/lib/supabase/database.types";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function num(formData: FormData, key: string) {
  const v = str(formData, key);
  return v === null ? null : Number(v);
}

export async function updateFarmSettings(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { error } = await supabase
    .from("farms")
    .update({
      name: str(formData, "name") ?? farm.name,
      unit_system: (str(formData, "unit_system") as UnitSystem) ?? farm.unit_system,
      currency: str(formData, "currency") ?? farm.currency,
    })
    .eq("id", farm.id);

  if (error) throw new Error(error.message);
  revalidatePath("/settings");
}

export async function updateSpeciesSettings(settingsId: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("species_settings")
    .update({
      gestation_days: num(formData, "gestation_days"),
      incubation_days: num(formData, "incubation_days"),
    })
    .eq("id", settingsId);

  if (error) throw new Error(error.message);
  revalidatePath("/settings");
}

export async function createBatch(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { error } = await supabase.from("batches").insert({
    farm_id: farm.id,
    name: str(formData, "name")!,
    species: (str(formData, "species") as Species) ?? "chicken",
    count: num(formData, "count") ?? 0,
    location: str(formData, "location"),
    notes: str(formData, "notes"),
  });

  if (error) throw new Error(error.message);
  revalidatePath("/settings");
}
