import { Baby } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { createBreedingEvent, recordBirth, updatePregnancyStatus } from "@/lib/actions/breeding";
import { FormField, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, Thead, Th, Td, Tr } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDate, daysUntil, titleCase } from "@/lib/utils";
import type { Tables } from "@/lib/supabase/database.types";

export default async function BreedingPage({
  searchParams,
}: {
  searchParams: Promise<{ dam_id?: string }>;
}) {
  const { dam_id } = await searchParams;
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const [{ data: females }, { data: males }, { data: batches }, { data: events }, { data: births }] = await Promise.all([
    supabase.from("animals").select("id, tag_id, species").eq("farm_id", farm.id).neq("sex", "male").order("tag_id"),
    supabase.from("animals").select("id, tag_id").eq("farm_id", farm.id).neq("sex", "female").order("tag_id"),
    supabase.from("batches").select("id, name").eq("farm_id", farm.id).order("name"),
    supabase
      .from("breeding_events")
      .select("*, dam:dam_id(tag_id), sire:sire_id(tag_id)")
      .eq("farm_id", farm.id)
      .order("date_bred", { ascending: false })
      .overrideTypes<
        Array<Tables<"breeding_events"> & { dam: { tag_id: string } | null; sire: { tag_id: string } | null }>,
        { merge: false }
      >(),
    supabase
      .from("births")
      .select("*, dam:dam_id(tag_id)")
      .order("date", { ascending: false })
      .limit(20)
      .overrideTypes<Array<Tables<"births"> & { dam: { tag_id: string } | null }>, { merge: false }>(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Breeding &amp; Pregnancy</h1>
        <p className="text-sm text-foreground/60">
          Due dates are auto-calculated from each species&apos; gestation length (configurable in Settings).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Log breeding event</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createBreedingEvent} className="space-y-4">
              <FormField label="Dam (female)" htmlFor="dam_id">
                <Select id="dam_id" name="dam_id" required defaultValue={dam_id ?? ""}>
                  <option value="">Select dam…</option>
                  {(females ?? []).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.tag_id} ({titleCase(f.species)})
                    </option>
                  ))}
                </Select>
              </FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Sire (male)" htmlFor="sire_id">
                  <Select id="sire_id" name="sire_id" defaultValue="">
                    <option value="">Unknown / AI</option>
                    {(males ?? []).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.tag_id}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="Method" htmlFor="method">
                  <Select id="method" name="method" defaultValue="natural">
                    <option value="natural">Natural</option>
                    <option value="ai">Artificial Insemination</option>
                  </Select>
                </FormField>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Date bred" htmlFor="date_bred">
                  <Input id="date_bred" name="date_bred" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} />
                </FormField>
                <FormField label="Group / batch (optional)" htmlFor="batch_id">
                  <Select id="batch_id" name="batch_id" defaultValue="">
                    <option value="">— None —</option>
                    {(batches ?? []).map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </Select>
                </FormField>
              </div>
              <FormField label="Notes" htmlFor="notes">
                <Textarea id="notes" name="notes" />
              </FormField>
              <Button type="submit" className="w-full">
                Log breeding event
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Record a birth</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={recordBirth} className="space-y-4">
              <FormField label="Dam" htmlFor="birth_dam_id">
                <Select id="birth_dam_id" name="dam_id" required defaultValue={dam_id ?? ""}>
                  <option value="">Select dam…</option>
                  {(females ?? []).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.tag_id}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Sire (for offspring lineage)" htmlFor="birth_sire_id">
                <Select id="birth_sire_id" name="sire_id" defaultValue="">
                  <option value="">Unknown</option>
                  {(males ?? []).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.tag_id}
                    </option>
                  ))}
                </Select>
              </FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Date" htmlFor="birth_date">
                  <Input id="birth_date" name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} />
                </FormField>
                <FormField label="Offspring count" htmlFor="offspring_count">
                  <Input id="offspring_count" name="offspring_count" type="number" min={1} defaultValue={1} required />
                </FormField>
              </div>
              <FormField label="Birth weights (kg, comma separated)" htmlFor="birth_weights">
                <Input id="birth_weights" name="birth_weights" placeholder="3.2, 3.5" />
              </FormField>
              <FormField label="Complications" htmlFor="complications">
                <Input id="complications" name="complications" />
              </FormField>
              <label className="flex items-center gap-2 text-sm text-foreground/70">
                <input type="checkbox" name="auto_create_offspring" defaultChecked className="h-4 w-4 rounded border-border" />
                Auto-create animal profiles for offspring (lineage pre-filled)
              </label>
              <Button type="submit" className="w-full" variant="accent">
                Record birth
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Breeding events</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!events || events.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={Baby} title="No breeding events yet" description="Log a breeding event above to start tracking due dates." />
            </div>
          ) : (
            <Table>
              <Thead>
                <tr>
                  <Th>Dam</Th>
                  <Th>Sire</Th>
                  <Th>Date bred</Th>
                  <Th>Method</Th>
                  <Th>Due date</Th>
                  <Th>Status</Th>
                  <Th>Actions</Th>
                </tr>
              </Thead>
              <tbody>
                {events.map((e) => {
                  const dam = e.dam as unknown as { tag_id: string } | null;
                  const sire = e.sire as unknown as { tag_id: string } | null;
                  const days = e.expected_due_date ? daysUntil(e.expected_due_date) : null;
                  const confirm = updatePregnancyStatus.bind(null, e.id, "confirmed");
                  const notPregnant = updatePregnancyStatus.bind(null, e.id, "not_pregnant");
                  return (
                    <Tr key={e.id}>
                      <Td>{dam?.tag_id ?? "—"}</Td>
                      <Td>{sire?.tag_id ?? "—"}</Td>
                      <Td>{formatDate(e.date_bred)}</Td>
                      <Td>{e.method.toUpperCase()}</Td>
                      <Td>
                        {formatDate(e.expected_due_date)}
                        {days !== null && e.pregnancy_status !== "birthed" && e.pregnancy_status !== "not_pregnant" && (
                          <span className="ml-1 text-xs text-foreground/50">({days <= 0 ? "due" : `${days}d`})</span>
                        )}
                      </Td>
                      <Td>
                        <Badge tone={e.pregnancy_status === "birthed" ? "accent" : e.pregnancy_status === "confirmed" ? "primary" : "neutral"}>
                          {titleCase(e.pregnancy_status)}
                        </Badge>
                      </Td>
                      <Td>
                        {e.pregnancy_status === "unconfirmed" && (
                          <div className="flex gap-2">
                            <form action={confirm}>
                              <button className="text-xs font-medium text-primary-600 hover:underline">Confirm</button>
                            </form>
                            <form action={notPregnant}>
                              <button className="text-xs font-medium text-foreground/50 hover:underline">Not pregnant</button>
                            </form>
                          </div>
                        )}
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent births</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!births || births.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={Baby} title="No births recorded yet" />
            </div>
          ) : (
            <Table>
              <Thead>
                <tr>
                  <Th>Dam</Th>
                  <Th>Date</Th>
                  <Th>Offspring</Th>
                  <Th>Birth weights</Th>
                  <Th>Complications</Th>
                </tr>
              </Thead>
              <tbody>
                {births.map((b) => {
                  const dam = b.dam as unknown as { tag_id: string } | null;
                  return (
                    <Tr key={b.id}>
                      <Td>{dam?.tag_id ?? "—"}</Td>
                      <Td>{formatDate(b.date)}</Td>
                      <Td>{b.offspring_count}</Td>
                      <Td>{b.birth_weights?.length ? b.birth_weights.join(", ") + " kg" : "—"}</Td>
                      <Td>{b.complications ?? "—"}</Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
