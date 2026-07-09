import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { AnimalForm } from "@/components/animal-form";
import { createAnimal } from "@/lib/actions/animals";

export default async function NewAnimalPage() {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { data: candidates } = await supabase
    .from("animals")
    .select("id, tag_id, sex")
    .eq("farm_id", farm.id)
    .order("tag_id");

  const dams = (candidates ?? []).filter((a) => a.sex !== "male");
  const sires = (candidates ?? []).filter((a) => a.sex !== "female");

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Add animal</h1>
        <p className="text-sm text-foreground/60">Create a new profile for this farm&apos;s herd or flock.</p>
      </div>
      <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
        <AnimalForm action={createAnimal} dams={dams} sires={sires} submitLabel="Create animal" />
      </div>
    </div>
  );
}
