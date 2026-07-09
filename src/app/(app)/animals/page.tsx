import Link from "next/link";
import { Beef, Plus, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { Table, Thead, Th, Td, Tr } from "@/components/ui/table";
import { Badge, statusTone } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { SPECIES_OPTIONS, ANIMAL_STATUS_OPTIONS } from "@/lib/constants";
import { formatDate, titleCase } from "@/lib/utils";
import type { AnimalStatus, Species } from "@/lib/supabase/database.types";

export default async function AnimalsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; species?: string; status?: string }>;
}) {
  const { q, species, status } = await searchParams;
  const { farm } = await requireFarm();
  const supabase = await createClient();

  let query = supabase
    .from("animals")
    .select("id, tag_id, species, breed, sex, status, location, dob")
    .eq("farm_id", farm.id)
    .order("created_at", { ascending: false });

  if (q) query = query.ilike("tag_id", `%${q}%`);
  if (species) query = query.eq("species", species as Species);
  if (status) query = query.eq("status", status as AnimalStatus);

  const { data: animals } = await query;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Animals</h1>
          <p className="text-sm text-foreground/60">{animals?.length ?? 0} records</p>
        </div>
        <ButtonLink href="/animals/new">
          <Plus className="h-4 w-4" /> Add Animal
        </ButtonLink>
      </div>

      <form className="flex flex-col gap-3 sm:flex-row" method="get">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
          <Input name="q" defaultValue={q} placeholder="Search by tag / ID" className="pl-9" />
        </div>
        <Select name="species" defaultValue={species ?? ""} className="sm:w-48">
          <option value="">All species</option>
          {SPECIES_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
        <Select name="status" defaultValue={status ?? ""} className="sm:w-48">
          <option value="">All statuses</option>
          {ANIMAL_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
        <button className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-muted" type="submit">
          Filter
        </button>
      </form>

      {!animals || animals.length === 0 ? (
        <EmptyState
          icon={Beef}
          title="No animals found"
          description="Add your first animal to start tracking health, breeding, and finances."
          action={
            <ButtonLink href="/animals/new" size="sm">
              <Plus className="h-4 w-4" /> Add Animal
            </ButtonLink>
          }
        />
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>Tag / ID</Th>
              <Th>Species</Th>
              <Th>Breed</Th>
              <Th>Sex</Th>
              <Th>Location</Th>
              <Th>DOB</Th>
              <Th>Status</Th>
            </tr>
          </Thead>
          <tbody>
            {animals.map((a) => (
              <Tr key={a.id}>
                <Td>
                  <Link href={`/animals/${a.id}`} className="font-medium text-primary-700 hover:underline">
                    {a.tag_id}
                  </Link>
                </Td>
                <Td>{titleCase(a.species)}</Td>
                <Td>{a.breed ?? "—"}</Td>
                <Td>{titleCase(a.sex)}</Td>
                <Td>{a.location ?? "—"}</Td>
                <Td>{formatDate(a.dob)}</Td>
                <Td>
                  <Badge tone={statusTone(a.status)}>{titleCase(a.status)}</Badge>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
