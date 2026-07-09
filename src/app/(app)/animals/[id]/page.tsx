import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { DetailTabs } from "@/components/detail-tabs";
import { Badge, statusTone } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, Thead, Th, Td, Tr } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { formatCurrency, formatDate, titleCase } from "@/lib/utils";
import { addWeightLog } from "@/lib/actions/animals";
import { FormField, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { HeartPulse, Scale, Wallet, Baby } from "lucide-react";
import { PhotoGallery } from "@/components/photo-gallery";
import type { Tables } from "@/lib/supabase/database.types";

const TABS = [
  { key: "profile", label: "Profile" },
  { key: "health", label: "Health" },
  { key: "breeding", label: "Breeding" },
  { key: "weight", label: "Weight" },
  { key: "financials", label: "Financials" },
];

export default async function AnimalDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab = "profile" } = await searchParams;
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const { data: animal } = await supabase
    .from("animals")
    .select("*, dam:dam_id(id, tag_id), sire:sire_id(id, tag_id)")
    .eq("farm_id", farm.id)
    .eq("id", id)
    .single()
    .overrideTypes<
      Tables<"animals"> & { dam: { id: string; tag_id: string } | null; sire: { id: string; tag_id: string } | null },
      { merge: false }
    >();

  if (!animal) notFound();

  const dam = animal.dam;
  const sire = animal.sire;

  let photos: { id: string; url: string }[] = [];
  if (tab === "profile") {
    const { data: photoRows } = await supabase.from("animal_photos").select("id, storage_path").eq("animal_id", id);
    if (photoRows && photoRows.length > 0) {
      const { data: signed } = await supabase.storage
        .from("farm-photos")
        .createSignedUrls(
          photoRows.map((p) => p.storage_path),
          3600,
        );
      photos = photoRows.map((p, i) => ({ id: p.id, url: signed?.[i]?.signedUrl ?? "" })).filter((p) => p.url);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{animal.tag_id}</h1>
            <Badge tone={statusTone(animal.status)}>{titleCase(animal.status)}</Badge>
          </div>
          <p className="text-sm text-foreground/60">
            {titleCase(animal.species)} {animal.breed && `· ${animal.breed}`} · {titleCase(animal.sex)}
          </p>
        </div>
        <ButtonLink href={`/animals/${id}/edit`} variant="secondary" size="sm">
          <Pencil className="h-4 w-4" /> Edit
        </ButtonLink>
      </div>

      <Card>
        <DetailTabs base={`/animals/${id}`} active={tab} tabs={TABS} />
        <CardContent>
          {tab === "profile" && (
            <div className="space-y-6">
              <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                <Field label="Date of birth" value={`${formatDate(animal.dob)}${animal.dob_estimated ? " (estimated)" : ""}`} />
                <Field label="Location / group" value={animal.location ?? "—"} />
                <Field label="Dam" value={dam ? <Link className="text-primary-600 hover:underline" href={`/animals/${dam.id}`}>{dam.tag_id}</Link> : "Unknown"} />
                <Field label="Sire" value={sire ? <Link className="text-primary-600 hover:underline" href={`/animals/${sire.id}`}>{sire.tag_id}</Link> : "Unknown"} />
                <Field label="Purchase price" value={formatCurrency(animal.purchase_price)} />
                <Field label="Sale price" value={formatCurrency(animal.sale_price)} />
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wide text-foreground/50">Notes</dt>
                  <dd className="mt-1 text-sm text-foreground whitespace-pre-wrap">{animal.notes || "—"}</dd>
                </div>
              </dl>
              <PhotoGallery farmId={farm.id} animalId={id} photos={photos} />
            </div>
          )}
          {tab === "health" && <HealthTab animalId={id} />}
          {tab === "breeding" && <BreedingTab animalId={id} />}
          {tab === "weight" && <WeightTab animalId={id} />}
          {tab === "financials" && <FinancialsTab animalId={id} />}
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-foreground/50">{label}</dt>
      <dd className="mt-1 text-sm text-foreground">{value}</dd>
    </div>
  );
}

async function HealthTab({ animalId }: { animalId: string }) {
  const supabase = await createClient();
  const { data: events } = await supabase
    .from("health_events")
    .select("*")
    .eq("animal_id", animalId)
    .order("date", { ascending: false });

  if (!events || events.length === 0) {
    return (
      <EmptyState
        icon={HeartPulse}
        title="No health records yet"
        description="Vaccinations, treatments, and vet visits for this animal will appear here."
        action={
          <ButtonLink href={`/health?animal_id=${animalId}`} size="sm">
            <Plus className="h-4 w-4" /> Log health event
          </ButtonLink>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <ButtonLink href={`/health?animal_id=${animalId}`} size="sm" variant="secondary">
          <Plus className="h-4 w-4" /> Log health event
        </ButtonLink>
      </div>
      <Table>
        <Thead>
          <tr>
            <Th>Date</Th>
            <Th>Type</Th>
            <Th>Details</Th>
            <Th>Cost</Th>
          </tr>
        </Thead>
        <tbody>
          {events.map((e) => (
            <Tr key={e.id}>
              <Td>{formatDate(e.date)}</Td>
              <Td>{titleCase(e.type)}</Td>
              <Td>{e.vaccine_name || e.medication || e.reason || e.description || e.cause || "—"}</Td>
              <Td>{formatCurrency(e.cost)}</Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

async function BreedingTab({ animalId }: { animalId: string }) {
  const supabase = await createClient();
  const { data: events } = await supabase
    .from("breeding_events")
    .select("*, sire:sire_id(tag_id)")
    .eq("dam_id", animalId)
    .order("date_bred", { ascending: false })
    .overrideTypes<Array<Tables<"breeding_events"> & { sire: { tag_id: string } | null }>, { merge: false }>();

  if (!events || events.length === 0) {
    return (
      <EmptyState
        icon={Baby}
        title="No breeding events yet"
        description="Breeding events where this animal is the dam will appear here."
        action={
          <ButtonLink href={`/breeding?dam_id=${animalId}`} size="sm">
            <Plus className="h-4 w-4" /> Log breeding event
          </ButtonLink>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <ButtonLink href={`/breeding?dam_id=${animalId}`} size="sm" variant="secondary">
          <Plus className="h-4 w-4" /> Log breeding event
        </ButtonLink>
      </div>
      <Table>
        <Thead>
          <tr>
            <Th>Date bred</Th>
            <Th>Sire</Th>
            <Th>Method</Th>
            <Th>Due date</Th>
            <Th>Status</Th>
          </tr>
        </Thead>
        <tbody>
          {events.map((e) => {
            const sire = e.sire as unknown as { tag_id: string } | null;
            return (
              <Tr key={e.id}>
                <Td>{formatDate(e.date_bred)}</Td>
                <Td>{sire?.tag_id ?? "—"}</Td>
                <Td>{e.method.toUpperCase()}</Td>
                <Td>{formatDate(e.expected_due_date)}</Td>
                <Td>
                  <Badge tone="primary">{titleCase(e.pregnancy_status)}</Badge>
                </Td>
              </Tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}

async function WeightTab({ animalId }: { animalId: string }) {
  const supabase = await createClient();
  const { data: logs } = await supabase
    .from("weight_logs")
    .select("*")
    .eq("animal_id", animalId)
    .order("date", { ascending: false });

  const addLog = addWeightLog.bind(null, animalId);

  return (
    <div className="space-y-6">
      <form action={addLog} className="grid grid-cols-1 gap-3 rounded-lg border border-border p-4 sm:grid-cols-4">
        <FormField label="Date" htmlFor="date">
          <Input id="date" name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required />
        </FormField>
        <FormField label="Weight (kg)" htmlFor="weight_kg">
          <Input id="weight_kg" name="weight_kg" type="number" step="0.1" required />
        </FormField>
        <FormField label="Notes" htmlFor="notes">
          <Input id="notes" name="notes" />
        </FormField>
        <div className="flex items-end">
          <Button type="submit" className="w-full">
            <Scale className="h-4 w-4" /> Log weight
          </Button>
        </div>
      </form>

      {!logs || logs.length === 0 ? (
        <EmptyState icon={Scale} title="No weight logs yet" description="Weight entries will appear here as you log them." />
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>Date</Th>
              <Th>Weight</Th>
              <Th>Notes</Th>
            </tr>
          </Thead>
          <tbody>
            {logs.map((l) => (
              <Tr key={l.id}>
                <Td>{formatDate(l.date)}</Td>
                <Td>{l.weight_kg} kg</Td>
                <Td>{l.notes ?? "—"}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}

async function FinancialsTab({ animalId }: { animalId: string }) {
  const supabase = await createClient();
  const { data: txns } = await supabase
    .from("financial_transactions")
    .select("*")
    .eq("animal_id", animalId)
    .order("date", { ascending: false });

  const totalExpense = (txns ?? []).filter((t) => t.txn_type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const totalIncome = (txns ?? []).filter((t) => t.txn_type === "income").reduce((s, t) => s + Number(t.amount), 0);

  if (!txns || txns.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="No financial records yet"
        description="Expenses and income linked to this animal will appear here."
        action={
          <ButtonLink href={`/finances?animal_id=${animalId}`} size="sm">
            <Plus className="h-4 w-4" /> Log transaction
          </ButtonLink>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-foreground/50">Invested</p>
          <p className="text-lg font-semibold text-danger-600">{formatCurrency(totalExpense)}</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-foreground/50">Earned</p>
          <p className="text-lg font-semibold text-primary-600">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-foreground/50">Net</p>
          <p className="text-lg font-semibold text-foreground">{formatCurrency(totalIncome - totalExpense)}</p>
        </div>
      </div>
      <Table>
        <Thead>
          <tr>
            <Th>Date</Th>
            <Th>Type</Th>
            <Th>Category</Th>
            <Th>Amount</Th>
          </tr>
        </Thead>
        <tbody>
          {txns.map((t) => (
            <Tr key={t.id}>
              <Td>{formatDate(t.date)}</Td>
              <Td>
                <Badge tone={t.txn_type === "income" ? "primary" : "danger"}>{titleCase(t.txn_type)}</Badge>
              </Td>
              <Td>{t.category}</Td>
              <Td>{formatCurrency(t.amount)}</Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
