"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import type { BreedingMethod, PregnancyStatus, Species } from "@/lib/supabase/database.types";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function num(formData: FormData, key: string) {
  const v = str(formData, key);
  return v === null ? null : Number(v);
}

export async function createBreedingEvent(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const damId = str(formData, "dam_id")!;
  const dateBred = str(formData, "date_bred") ?? new Date().toISOString().slice(0, 10);

  const { data: dam } = await supabase.from("animals").select("species").eq("id", damId).single();

  let expectedDueDate: string | null = null;
  if (dam) {
    const { data: settings } = await supabase
      .from("species_settings")
      .select("gestation_days, incubation_days")
      .eq("farm_id", farm.id)
      .eq("species", dam.species as Species)
      .maybeSingle();

    const days = settings?.gestation_days ?? settings?.incubation_days;
    if (days) {
      const d = new Date(dateBred);
      d.setDate(d.getDate() + days);
      expectedDueDate = d.toISOString().slice(0, 10);
    }
  }

  const { error } = await supabase.from("breeding_events").insert({
    farm_id: farm.id,
    dam_id: damId,
    sire_id: str(formData, "sire_id"),
    batch_id: str(formData, "batch_id"),
    date_bred: dateBred,
    method: (str(formData, "method") as BreedingMethod) ?? "natural",
    expected_due_date: expectedDueDate,
    notes: str(formData, "notes"),
  });

  if (error) throw new Error(error.message);

  revalidatePath("/breeding");
  revalidatePath("/dashboard");
}

export async function updatePregnancyStatus(eventId: string, status: PregnancyStatus) {
  const supabase = await createClient();
  const { error } = await supabase.from("breeding_events").update({ pregnancy_status: status }).eq("id", eventId);
  if (error) throw new Error(error.message);
  revalidatePath("/breeding");
}

export async function recordBirth(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const damId = str(formData, "dam_id")!;
  const breedingEventId = str(formData, "breeding_event_id");
  const date = str(formData, "date") ?? new Date().toISOString().slice(0, 10);
  const offspringCount = num(formData, "offspring_count") ?? 1;
  const weightsRaw = str(formData, "birth_weights");
  const birthWeights = weightsRaw
    ? weightsRaw
        .split(",")
        .map((w) => Number(w.trim()))
        .filter((n) => !Number.isNaN(n))
    : [];

  const { data: dam } = await supabase.from("animals").select("tag_id, species, location").eq("id", damId).single();

  const { error: birthError } = await supabase.from("births").insert({
    breeding_event_id: breedingEventId,
    dam_id: damId,
    date,
    offspring_count: offspringCount,
    birth_weights: birthWeights,
    complications: str(formData, "complications"),
    notes: str(formData, "notes"),
  });

  if (birthError) throw new Error(birthError.message);

  if (breedingEventId) {
    await supabase.from("breeding_events").update({ pregnancy_status: "birthed" }).eq("id", breedingEventId);
  }

  if (formData.get("auto_create_offspring") === "on" && dam) {
    const sireId = str(formData, "sire_id");
    const offspring = Array.from({ length: offspringCount }, (_, i) => ({
      farm_id: farm.id,
      tag_id: `${dam.tag_id}-${date}-${i + 1}`,
      species: dam.species,
      sex: "unknown" as const,
      dob: date,
      status: "active" as const,
      location: dam.location,
      dam_id: damId,
      sire_id: sireId,
    }));
    const { error: offspringError } = await supabase.from("animals").insert(offspring);
    if (offspringError) throw new Error(offspringError.message);
  }

  revalidatePath("/breeding");
  revalidatePath("/animals");
  revalidatePath("/dashboard");
}
