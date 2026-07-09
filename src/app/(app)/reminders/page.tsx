import { BellRing, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { createReminder, toggleReminder } from "@/lib/actions/reminders";
import { FormField, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { REMINDER_TYPES } from "@/lib/constants";
import { formatDate, daysUntil, titleCase } from "@/lib/utils";

export default async function RemindersPage() {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const [{ data: animals }, { data: reminders }] = await Promise.all([
    supabase.from("animals").select("id, tag_id").eq("farm_id", farm.id).order("tag_id"),
    supabase
      .from("reminders")
      .select("*, animals(tag_id)")
      .eq("farm_id", farm.id)
      .order("completed", { ascending: true })
      .order("due_date", { ascending: true }),
  ]);

  const upcoming = (reminders ?? []).filter((r) => !r.completed);
  const done = (reminders ?? []).filter((r) => r.completed).slice(0, 20);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Reminders</h1>
        <p className="text-sm text-foreground/60">All upcoming tasks across the farm — vaccinations, breeding milestones, restocks, and custom to-dos.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New reminder</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createReminder} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Title" htmlFor="title">
              <Input id="title" name="title" required placeholder="e.g. Deworm herd" />
            </FormField>
            <FormField label="Type" htmlFor="reminder_type">
              <Select id="reminder_type" name="reminder_type" defaultValue="custom">
                {REMINDER_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Due date" htmlFor="due_date">
              <Input id="due_date" name="due_date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} />
            </FormField>
            <FormField label="Animal (optional)" htmlFor="reminder_animal_id">
              <Select id="reminder_animal_id" name="animal_id" defaultValue="">
                <option value="">— None —</option>
                {(animals ?? []).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.tag_id}
                  </option>
                ))}
              </Select>
            </FormField>
            <div className="flex items-center gap-3 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm text-foreground/70">
                <input type="checkbox" name="recurring" className="h-4 w-4 rounded border-border" />
                Recurring
              </label>
              <Input name="recurrence_interval_days" type="number" min={1} placeholder="Repeat every N days" className="max-w-[220px]" />
            </div>
            <div className="sm:col-span-2">
              <FormField label="Notes" htmlFor="reminder_notes">
                <Textarea id="reminder_notes" name="notes" />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full">
                Add reminder
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming ({upcoming.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {upcoming.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={BellRing} title="Nothing due" description="You're all caught up." />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {upcoming.map((r) => {
                const animal = r.animals as unknown as { tag_id: string } | null;
                const days = daysUntil(r.due_date);
                const complete = toggleReminder.bind(null, r.id, true);
                return (
                  <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="flex items-center gap-3">
                      <form action={complete}>
                        <button
                          type="submit"
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-border hover:border-primary-500 hover:bg-primary-50"
                          title="Mark complete"
                        >
                          <Check className="h-3.5 w-3.5 text-primary-600" />
                        </button>
                      </form>
                      <div>
                        <p className="text-sm font-medium text-foreground">{r.title}</p>
                        <p className="text-xs text-foreground/50">
                          {titleCase(r.reminder_type)}
                          {animal && ` · ${animal.tag_id}`}
                          {r.recurring && " · recurring"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={days <= 0 ? "danger" : days <= 3 ? "accent" : "neutral"}>{days <= 0 ? "Due" : `${days}d`}</Badge>
                      <span className="hidden text-xs text-foreground/50 sm:inline">{formatDate(r.due_date)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {done.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recently completed</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {done.map((r) => (
                <li key={r.id} className="flex items-center justify-between px-5 py-3 text-sm text-foreground/50">
                  <span className="line-through">{r.title}</span>
                  <span>{formatDate(r.due_date)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
