import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { AnimalForm } from "@/components/animal-form";
import { updateAnimal, deleteAnimal } from "@/lib/actions/animals";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export default async function EditAnimalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { data: animal } = await supabase.from("animals").select("*").eq("farm_id", farm.id).eq("id", id).single();
  if (!animal) notFound();

  const { data: candidates } = await supabase
    .from("animals")
    .select("id, tag_id, sex")
    .eq("farm_id", farm.id)
    .neq("id", id)
    .order("tag_id");

  const dams = (candidates ?? []).filter((a) => a.sex !== "male");
  const sires = (candidates ?? []).filter((a) => a.sex !== "female");

  const update = updateAnimal.bind(null, id);
  const remove = deleteAnimal.bind(null, id);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Edit {animal.tag_id}</h1>
          <p className="text-sm text-foreground/60">Update this animal&apos;s profile.</p>
        </div>
        <form action={remove}>
          <Button type="submit" variant="danger" size="sm">
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </form>
      </div>
      <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
        <AnimalForm action={update} animal={animal} dams={dams} sires={sires} submitLabel="Save changes" />
      </div>
    </div>
  );
}
