import Link from "next/link";
import { Beef, HeartPulse, Baby, Wheat, BellRing, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDate, daysUntil, titleCase } from "@/lib/utils";

export default async function DashboardPage() {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const [animalsRes, remindersRes, upcomingHealthRes, upcomingBreedingRes, lowStockRes, speciesRes] = await Promise.all([
    supabase.from("animals").select("id, status").eq("farm_id", farm.id),
    supabase
      .from("reminders")
      .select("id, title, due_date, reminder_type")
      .eq("farm_id", farm.id)
      .eq("completed", false)
      .order("due_date", { ascending: true })
      .limit(6),
    supabase
      .from("health_events")
      .select("id, vaccine_name, next_due_date, animal_id, animals(tag_id)")
      .eq("farm_id", farm.id)
      .not("next_due_date", "is", null)
      .gte("next_due_date", new Date().toISOString().slice(0, 10))
      .order("next_due_date", { ascending: true })
      .limit(5),
    supabase
      .from("breeding_events")
      .select("id, expected_due_date, dam_id, animals!breeding_events_dam_id_fkey(tag_id)")
      .eq("farm_id", farm.id)
      .in("pregnancy_status", ["unconfirmed", "confirmed"])
      .not("expected_due_date", "is", null)
      .order("expected_due_date", { ascending: true })
      .limit(5)
      .overrideTypes<
        Array<{ id: string; expected_due_date: string | null; dam_id: string; animals: { tag_id: string } | null }>,
        { merge: false }
      >(),
    supabase.from("feed_items").select("id, name, quantity_on_hand, unit, low_stock_threshold").eq("farm_id", farm.id),
    supabase.from("animals").select("species").eq("farm_id", farm.id).eq("status", "active"),
  ]);

  const animals = animalsRes.data ?? [];
  const activeCount = animals.filter((a) => a.status === "active").length;
  const soldCount = animals.filter((a) => a.status === "sold").length;

  const lowStockItems = (lowStockRes.data ?? []).filter(
    (item) => item.low_stock_threshold !== null && item.quantity_on_hand <= item.low_stock_threshold,
  );

  const speciesCounts = (speciesRes.data ?? []).reduce<Record<string, number>>((acc, a) => {
    acc[a.species] = (acc[a.species] ?? 0) + 1;
    return acc;
  }, {});

  const alertItems = [
    ...(remindersRes.data ?? []).map((r) => ({
      id: `reminder-${r.id}`,
      label: r.title,
      date: r.due_date,
      tone: "primary" as const,
      href: "/reminders",
    })),
    ...(upcomingHealthRes.data ?? []).map((h) => ({
      id: `health-${h.id}`,
      label: `${h.vaccine_name ?? "Vaccination"} due — ${(h.animals as unknown as { tag_id: string } | null)?.tag_id ?? "animal"}`,
      date: h.next_due_date!,
      tone: "accent" as const,
      href: "/health",
    })),
    ...(upcomingBreedingRes.data ?? []).map((b) => ({
      id: `breeding-${b.id}`,
      label: `Due date — ${(b.animals as unknown as { tag_id: string } | null)?.tag_id ?? "dam"}`,
      date: b.expected_due_date!,
      tone: "earth" as const,
      href: "/breeding",
    })),
  ]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Welcome back</h1>
        <p className="text-sm text-foreground/60">Here&apos;s what&apos;s happening on {farm.name} today.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active animals" value={activeCount} icon={Beef} tone="primary" />
        <StatCard label="Sold / removed" value={soldCount} icon={Beef} tone="earth" />
        <StatCard label="Upcoming alerts" value={alertItems.length} icon={BellRing} tone="accent" />
        <StatCard
          label="Low stock items"
          value={lowStockItems.length}
          icon={Wheat}
          tone={lowStockItems.length > 0 ? "danger" : "primary"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming alerts</CardTitle>
            <Link href="/reminders" className="text-xs font-medium text-primary-600 hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {alertItems.length === 0 ? (
              <div className="p-5">
                <EmptyState icon={BellRing} title="No upcoming alerts" description="Vaccinations, breeding due dates, and reminders will show up here." />
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {alertItems.map((item) => {
                  const days = daysUntil(item.date);
                  return (
                    <li key={item.id}>
                      <Link href={item.href} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-surface-muted">
                        <div className="flex items-center gap-3">
                          <Badge tone={item.tone}>{days <= 0 ? "Due" : `${days}d`}</Badge>
                          <span className="text-sm text-foreground">{item.label}</span>
                        </div>
                        <span className="text-xs text-foreground/50">{formatDate(item.date)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Herd by species</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.keys(speciesCounts).length === 0 ? (
              <p className="text-sm text-foreground/50">No active animals yet.</p>
            ) : (
              Object.entries(speciesCounts).map(([species, count]) => (
                <div key={species} className="flex items-center justify-between text-sm">
                  <span className="text-foreground/70">{titleCase(species)}</span>
                  <span className="font-semibold text-foreground">{count}</span>
                </div>
              ))
            )}
            <Link
              href="/animals"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:underline"
            >
              View all animals <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Quick links</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {[
              { href: "/animals/new", label: "Add animal", icon: Beef },
              { href: "/health", label: "Log health event", icon: HeartPulse },
              { href: "/breeding", label: "Log breeding", icon: Baby },
              { href: "/feed", label: "Log feed", icon: Wheat },
            ].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center gap-2 rounded-lg border border-border p-4 text-center text-xs font-medium text-foreground/70 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Low stock feed</CardTitle>
            <Link href="/feed" className="text-xs font-medium text-primary-600 hover:underline">
              Manage inventory
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {lowStockItems.length === 0 ? (
              <div className="p-5">
                <EmptyState icon={Wheat} title="Stock levels look healthy" description="You'll see an alert here when any feed item drops below its threshold." />
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {lowStockItems.map((item) => (
                  <li key={item.id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <span className="text-foreground">{item.name}</span>
                    <Badge tone="danger">
                      {item.quantity_on_hand} {item.unit} left
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
