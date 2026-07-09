import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";

export async function requireFarm(): Promise<{ farm: Tables<"farms">; userId: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("farm_id").eq("id", user.id).single();

  if (!profile?.farm_id) redirect("/login");

  const { data: farm } = await supabase.from("farms").select("*").eq("id", profile.farm_id).single();

  if (!farm) redirect("/login");

  return { farm, userId: user.id };
}
