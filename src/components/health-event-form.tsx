"use client";

import { useState } from "react";
import { FormField, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { HEALTH_EVENT_TYPES } from "@/lib/constants";
import type { HealthEventType } from "@/lib/supabase/database.types";

export function HealthEventForm({
  action,
  animals,
  batches,
  defaultAnimalId,
}: {
  action: (formData: FormData) => void;
  animals: { id: string; tag_id: string }[];
  batches: { id: string; name: string }[];
  defaultAnimalId?: string;
}) {
  const [type, setType] = useState<HealthEventType>("vaccination");

  return (
    <form action={action} className="space-y-4 rounded-xl border border-border bg-surface p-6 shadow-sm">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField label="Event type" htmlFor="type">
          <Select id="type" name="type" value={type} onChange={(e) => setType(e.target.value as HealthEventType)}>
            {HEALTH_EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Animal" htmlFor="animal_id">
          <Select id="animal_id" name="animal_id" defaultValue={defaultAnimalId ?? ""}>
            <option value="">— None —</option>
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.tag_id}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Batch (poultry group)" htmlFor="batch_id">
          <Select id="batch_id" name="batch_id" defaultValue="">
            <option value="">— None —</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <FormField label="Date" htmlFor="date">
        <Input id="date" name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required />
      </FormField>

      {type === "vaccination" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Vaccine" htmlFor="vaccine_name">
            <Input id="vaccine_name" name="vaccine_name" required />
          </FormField>
          <FormField label="Next due date" htmlFor="next_due_date">
            <Input id="next_due_date" name="next_due_date" type="date" />
          </FormField>
        </div>
      )}

      {type === "treatment" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Medication" htmlFor="medication">
            <Input id="medication" name="medication" required />
          </FormField>
          <FormField label="Dosage" htmlFor="dosage">
            <Input id="dosage" name="dosage" />
          </FormField>
          <FormField label="Administered by" htmlFor="administered_by">
            <Input id="administered_by" name="administered_by" />
          </FormField>
          <FormField label="Withdrawal period (days)" htmlFor="withdrawal_days" hint="For meat/milk safety">
            <Input id="withdrawal_days" name="withdrawal_days" type="number" min={0} />
          </FormField>
        </div>
      )}

      {type === "vet_visit" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Reason" htmlFor="reason">
            <Input id="reason" name="reason" required />
          </FormField>
          <FormField label="Diagnosis" htmlFor="diagnosis">
            <Input id="diagnosis" name="diagnosis" />
          </FormField>
          <FormField label="Cost" htmlFor="cost">
            <Input id="cost" name="cost" type="number" step="0.01" />
          </FormField>
          <FormField label="Vet contact" htmlFor="vet_contact">
            <Input id="vet_contact" name="vet_contact" />
          </FormField>
        </div>
      )}

      {type === "illness" && (
        <FormField label="Description" htmlFor="description">
          <Textarea id="description" name="description" required />
        </FormField>
      )}

      {type === "death" && (
        <FormField label="Cause of death" htmlFor="cause">
          <Input id="cause" name="cause" required />
        </FormField>
      )}

      <FormField label="Notes" htmlFor="notes">
        <Textarea id="notes" name="notes" />
      </FormField>

      <div className="flex justify-end">
        <Button type="submit">Save health event</Button>
      </div>
    </form>
  );
}
