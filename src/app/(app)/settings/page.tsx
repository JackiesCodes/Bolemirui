import { Download, Layers } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { updateFarmSettings, updateSpeciesSettings, createBatch } from "@/lib/actions/settings";
import { FormField, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { SPECIES_OPTIONS } from "@/lib/constants";
import { titleCase } from "@/lib/utils";

export default async function SettingsPage() {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const [{ data: speciesSettings }, { data: batches }] = await Promise.all([
    supabase.from("species_settings").select("*").eq("farm_id", farm.id).order("species"),
    supabase.from("batches").select("*").eq("farm_id", farm.id).order("created_at", { ascending: false }),
  ]);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Settings</h1>
        <p className="text-sm text-foreground/60">Manage farm details, species defaults, batches, and data exports.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Farm details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateFarmSettings} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Farm name" htmlFor="farm_name">
              <Input id="farm_name" name="name" defaultValue={farm.name} required />
            </FormField>
            <FormField label="Currency" htmlFor="currency">
              <Select id="currency" name="currency" defaultValue={farm.currency}>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="ZAR">ZAR (R)</option>
                <option value="KES">KES (KSh)</option>
                <option value="NGN">NGN (₦)</option>
              </Select>
            </FormField>
            <FormField label="Weight unit" htmlFor="unit_system">
              <Select id="unit_system" name="unit_system" defaultValue={farm.unit_system}>
                <option value="kg">Kilograms (kg)</option>
                <option value="lb">Pounds (lb)</option>
              </Select>
            </FormField>
            <div className="flex items-end sm:col-span-2">
              <Button type="submit">Save farm details</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Species &amp; gestation settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-foreground/60">
            Gestation and incubation lengths drive automatic breeding due-date calculations. Adjust them for your
            specific breeds if needed.
          </p>
          <div className="space-y-3">
            {(speciesSettings ?? []).map((s) => {
              const update = updateSpeciesSettings.bind(null, s.id);
              return (
                <form
                  key={s.id}
                  action={update}
                  className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-end"
                >
                  <div className="w-28 pb-2 text-sm font-medium text-foreground">{titleCase(s.species)}</div>
                  <FormField label="Gestation days" htmlFor={`gestation-${s.id}`}>
                    <Input id={`gestation-${s.id}`} name="gestation_days" type="number" min={0} defaultValue={s.gestation_days ?? ""} />
                  </FormField>
                  <FormField label="Incubation days" htmlFor={`incubation-${s.id}`}>
                    <Input id={`incubation-${s.id}`} name="incubation_days" type="number" min={0} defaultValue={s.incubation_days ?? ""} />
                  </FormField>
                  <Button type="submit" size="sm" variant="secondary">
                    Save
                  </Button>
                </form>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Batches (flocks / groups)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-foreground/60">
            Poultry and other group-managed animals can be tracked as a batch instead of individual records.
          </p>
          <form action={createBatch} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <Input name="name" placeholder="Batch name" required className="sm:col-span-1" />
            <Select name="species" defaultValue="chicken">
              {SPECIES_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
            <Input name="count" type="number" min={0} placeholder="Count" />
            <Input name="location" placeholder="Location" />
            <div className="sm:col-span-4">
              <Textarea name="notes" placeholder="Notes (optional)" />
            </div>
            <div className="sm:col-span-4">
              <Button type="submit" className="w-full sm:w-auto">
                <Layers className="h-4 w-4" /> Add batch
              </Button>
            </div>
          </form>

          {!batches || batches.length === 0 ? (
            <EmptyState icon={Layers} title="No batches yet" />
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {batches.map((b) => (
                <li key={b.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-foreground">{b.name}</p>
                    <p className="text-xs text-foreground/50">
                      {titleCase(b.species)} {b.location && `· ${b.location}`}
                    </p>
                  </div>
                  <Badge tone="primary">{b.count} head</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data export &amp; backup</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <a href="/api/export/animals" className="flex-1">
            <Button type="button" variant="secondary" className="w-full">
              <Download className="h-4 w-4" /> Export herd inventory (CSV)
            </Button>
          </a>
          <a href="/api/export/finances" className="flex-1">
            <Button type="button" variant="secondary" className="w-full">
              <Download className="h-4 w-4" /> Export financial report (CSV)
            </Button>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
