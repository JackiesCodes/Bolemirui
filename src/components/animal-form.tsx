import { FormField, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { SPECIES_OPTIONS, ANIMAL_STATUS_OPTIONS } from "@/lib/constants";
import { titleCase } from "@/lib/utils";
import type { Tables } from "@/lib/supabase/database.types";

export function AnimalForm({
  action,
  animal,
  dams,
  sires,
  submitLabel = "Save animal",
}: {
  action: (formData: FormData) => void;
  animal?: Tables<"animals">;
  dams: Pick<Tables<"animals">, "id" | "tag_id">[];
  sires: Pick<Tables<"animals">, "id" | "tag_id">[];
  submitLabel?: string;
}) {
  return (
    <form action={action} className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Tag / ID" htmlFor="tag_id">
          <Input id="tag_id" name="tag_id" required defaultValue={animal?.tag_id} placeholder="e.g. C-014" />
        </FormField>
        <FormField label="Species" htmlFor="species">
          <Select id="species" name="species" required defaultValue={animal?.species ?? "cattle"}>
            {SPECIES_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Breed" htmlFor="breed">
          <Input id="breed" name="breed" defaultValue={animal?.breed ?? ""} />
        </FormField>
        <FormField label="Sex" htmlFor="sex">
          <Select id="sex" name="sex" defaultValue={animal?.sex ?? "unknown"}>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="unknown">Unknown</option>
          </Select>
        </FormField>
        <FormField label="Date of birth" htmlFor="dob">
          <Input id="dob" name="dob" type="date" defaultValue={animal?.dob ?? ""} />
        </FormField>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm text-foreground/70">
            <input type="checkbox" name="dob_estimated" defaultChecked={animal?.dob_estimated} className="h-4 w-4 rounded border-border" />
            Date of birth is estimated
          </label>
        </div>
        <FormField label="Status" htmlFor="status">
          <Select id="status" name="status" defaultValue={animal?.status ?? "active"}>
            {ANIMAL_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {titleCase(s)}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Location / pen / group" htmlFor="location">
          <Input id="location" name="location" defaultValue={animal?.location ?? ""} />
        </FormField>
        <FormField label="Dam (mother)" htmlFor="dam_id">
          <Select id="dam_id" name="dam_id" defaultValue={animal?.dam_id ?? ""}>
            <option value="">— Unknown —</option>
            {dams.map((d) => (
              <option key={d.id} value={d.id}>
                {d.tag_id}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Sire (father)" htmlFor="sire_id">
          <Select id="sire_id" name="sire_id" defaultValue={animal?.sire_id ?? ""}>
            <option value="">— Unknown —</option>
            {sires.map((s) => (
              <option key={s.id} value={s.id}>
                {s.tag_id}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Purchase price" htmlFor="purchase_price">
          <Input id="purchase_price" name="purchase_price" type="number" step="0.01" defaultValue={animal?.purchase_price ?? ""} />
        </FormField>
        {animal && (
          <FormField label="Sale price" htmlFor="sale_price">
            <Input id="sale_price" name="sale_price" type="number" step="0.01" defaultValue={animal?.sale_price ?? ""} />
          </FormField>
        )}
      </div>
      <FormField label="Notes" htmlFor="notes">
        <Textarea id="notes" name="notes" defaultValue={animal?.notes ?? ""} />
      </FormField>
      <div className="flex justify-end gap-3">
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}
