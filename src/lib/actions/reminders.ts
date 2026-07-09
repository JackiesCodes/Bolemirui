"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import type { ReminderType } from "@/lib/supabase/database.types";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function num(formData: FormData, key: string) {
  const v = str(formData, key);
  return v === null ? null : Number(v);
}

export async function createReminder(formData: FormData) {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { error } = await supabase.from("reminders").insert({
    farm_id: farm.id,
    title: str(formData, "title")!,
    reminder_type: (str(formData, "reminder_type") as ReminderType) ?? "custom",
    due_date: str(formData, "due_date")!,
    recurring: formData.get("recurring") === "on",
    recurrence_interval_days: num(formData, "recurrence_interval_days"),
    animal_id: str(formData, "animal_id"),
    notes: str(formData, "notes"),
  });

  if (error) throw new Error(error.message);
  revalidatePath("/reminders");
  revalidatePath("/dashboard");
}

export async function toggleReminder(reminderId: string, completed: boolean) {
  const supabase = await createClient();

  if (completed) {
    const { data: reminder } = await supabase
      .from("reminders")
      .select("*")
      .eq("id", reminderId)
      .single();

    if (reminder?.recurring && reminder.recurrence_interval_days) {
      const next = new Date(reminder.due_date);
      next.setDate(next.getDate() + reminder.recurrence_interval_days);
      await supabase.from("reminders").insert({
        farm_id: reminder.farm_id,
        title: reminder.title,
        reminder_type: reminder.reminder_type,
        due_date: next.toISOString().slice(0, 10),
        recurring: true,
        recurrence_interval_days: reminder.recurrence_interval_days,
        animal_id: reminder.animal_id,
        batch_id: reminder.batch_id,
        notes: reminder.notes,
      });
    }
  }

  const { error } = await supabase.from("reminders").update({ completed }).eq("id", reminderId);
  if (error) throw new Error(error.message);

  revalidatePath("/reminders");
  revalidatePath("/dashboard");
}
