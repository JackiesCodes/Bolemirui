import { HeartPulse } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { HealthEventForm } from "@/components/health-event-form";
import { createHealthEvent } from "@/lib/actions/health";
import { Table, Thead, Th, Td, Tr } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, titleCase } from "@/lib/utils";

export default async function HealthPage({
  searchParams,
}: {
  searchParams: Promise<{ animal_id?: string }>;
}) {
  const { animal_id } = await searchParams;
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const [{ data: animals }, { data: batches }, { data: events }] = await Promise.all([
    supabase.from("animals").select("id, tag_id").eq("farm_id", farm.id).order("tag_id"),
    supabase.from("batches").select("id, name").eq("farm_id", farm.id).order("name"),
    supabase
      .from("health_events")
      .select("*, animals(tag_id), batches(name)")
      .eq("farm_id", farm.id)
      .order("date", { ascending: false })
      .limit(100),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Health</h1>
        <p className="text-sm text-foreground/60">Vaccinations, treatments, vet visits, and illness logs.</p>
      </div>

      <HealthEventForm action={createHealthEvent} animals={animals ?? []} batches={batches ?? []} defaultAnimalId={animal_id} />

      {!events || events.length === 0 ? (
        <EmptyState icon={HeartPulse} title="No health events logged yet" description="Records you add above will show up here." />
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>Date</Th>
              <Th>Type</Th>
              <Th>Subject</Th>
              <Th>Details</Th>
              <Th>Cost</Th>
            </tr>
          </Thead>
          <tbody>
            {events.map((e) => {
              const animal = e.animals as unknown as { tag_id: string } | null;
              const batch = e.batches as unknown as { name: string } | null;
              return (
                <Tr key={e.id}>
                  <Td>{formatDate(e.date)}</Td>
                  <Td>
                    <Badge tone={e.type === "death" ? "danger" : "primary"}>{titleCase(e.type)}</Badge>
                  </Td>
                  <Td>{animal?.tag_id ?? batch?.name ?? "—"}</Td>
                  <Td>{e.vaccine_name || e.medication || e.reason || e.description || e.cause || "—"}</Td>
                  <Td>{formatCurrency(e.cost)}</Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </div>
  );
}
