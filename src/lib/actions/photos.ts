"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addAnimalPhoto(animalId: string, storagePath: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("animal_photos").insert({ animal_id: animalId, storage_path: storagePath });
  if (error) throw new Error(error.message);
  revalidatePath(`/animals/${animalId}`);
}

export async function deleteAnimalPhoto(photoId: string, animalId: string) {
  const supabase = await createClient();
  const { data: photo } = await supabase.from("animal_photos").select("storage_path").eq("id", photoId).single();
  if (photo) await supabase.storage.from("farm-photos").remove([photo.storage_path]);
  const { error } = await supabase.from("animal_photos").delete().eq("id", photoId);
  if (error) throw new Error(error.message);
  revalidatePath(`/animals/${animalId}`);
}
