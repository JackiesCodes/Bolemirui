"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import type { AnimalStatus, Sex, Species } from "@/lib/supabase/database.types";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function num(formData: FormData, key: string) {
  const v = str(formData, key);
  return v === null ? null : Number(v);
}

export async function createAnimal(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("animals")
    .insert({
      farm_id: farm.id,
      tag_id: str(formData, "tag_id")!,
      species: str(formData, "species") as Species,
      breed: str(formData, "breed"),
      sex: (str(formData, "sex") as Sex) ?? "unknown",
      dob: str(formData, "dob"),
      dob_estimated: formData.get("dob_estimated") === "on",
      status: (str(formData, "status") as AnimalStatus) ?? "active",
      location: str(formData, "location"),
      dam_id: str(formData, "dam_id"),
      sire_id: str(formData, "sire_id"),
      purchase_price: num(formData, "purchase_price"),
      notes: str(formData, "notes"),
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/animals");
  redirect(`/animals/${data.id}`);
}

export async function updateAnimal(animalId: string, formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("animals")
    .update({
      tag_id: str(formData, "tag_id")!,
      species: str(formData, "species") as Species,
      breed: str(formData, "breed"),
      sex: (str(formData, "sex") as Sex) ?? "unknown",
      dob: str(formData, "dob"),
      dob_estimated: formData.get("dob_estimated") === "on",
      status: (str(formData, "status") as AnimalStatus) ?? "active",
      location: str(formData, "location"),
      dam_id: str(formData, "dam_id"),
      sire_id: str(formData, "sire_id"),
      purchase_price: num(formData, "purchase_price"),
      sale_price: num(formData, "sale_price"),
      notes: str(formData, "notes"),
    })
    .eq("id", animalId);

  if (error) throw new Error(error.message);

  revalidatePath("/animals");
  revalidatePath(`/animals/${animalId}`);
  redirect(`/animals/${animalId}`);
}

export async function deleteAnimal(animalId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("animals").delete().eq("id", animalId);
  if (error) throw new Error(error.message);
  revalidatePath("/animals");
  redirect("/animals");
}

export async function addWeightLog(animalId: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("weight_logs").insert({
    animal_id: animalId,
    date: str(formData, "date") ?? new Date().toISOString().slice(0, 10),
    weight_kg: num(formData, "weight_kg")!,
    notes: str(formData, "notes"),
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/animals/${animalId}`);
}
