import { Wheat, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { createFeedItem, createFeedLog, createEquipmentItem } from "@/lib/actions/feed";
import { FormField, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, Thead, Th, Td, Tr } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { FEED_TYPES } from "@/lib/constants";
import { formatCurrency, formatDate, titleCase } from "@/lib/utils";

export default async function FeedPage() {
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const [{ data: feedItems }, { data: animals }, { data: batches }, { data: logs }, { data: equipment }] = await Promise.all([
    supabase.from("feed_items").select("*").eq("farm_id", farm.id).order("name"),
    supabase.from("animals").select("id, tag_id").eq("farm_id", farm.id).order("tag_id"),
    supabase.from("batches").select("id, name").eq("farm_id", farm.id).order("name"),
    supabase
      .from("feed_logs")
      .select("*, feed_items(name, unit)")
      .eq("farm_id", farm.id)
      .order("date", { ascending: false })
      .limit(30),
    supabase.from("equipment_items").select("*").eq("farm_id", farm.id).order("name"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Feed &amp; Inventory</h1>
        <p className="text-sm text-foreground/60">Track stock levels, log consumption and purchases.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add feed type</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createFeedItem} className="space-y-4">
              <FormField label="Name" htmlFor="feed_name">
                <Input id="feed_name" name="name" required placeholder="e.g. Alfalfa Hay" />
              </FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Type" htmlFor="feed_type">
                  <Select id="feed_type" name="type" defaultValue="">
                    <option value="">Select…</option>
                    {FEED_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="Unit" htmlFor="unit">
                  <Select id="unit" name="unit" defaultValue="kg">
                    <option value="kg">kg</option>
                    <option value="lb">lb</option>
                    <option value="bags">bags</option>
                    <option value="bales">bales</option>
                  </Select>
                </FormField>
                <FormField label="Quantity on hand" htmlFor="quantity_on_hand">
                  <Input id="quantity_on_hand" name="quantity_on_hand" type="number" step="0.1" defaultValue={0} />
                </FormField>
                <FormField label="Low stock threshold" htmlFor="low_stock_threshold">
                  <Input id="low_stock_threshold" name="low_stock_threshold" type="number" step="0.1" />
                </FormField>
              </div>
              <Button type="submit" className="w-full">
                Add feed item
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Log consumption / purchase</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createFeedLog} className="space-y-4">
              <FormField label="Feed item" htmlFor="feed_item_id">
                <Select id="feed_item_id" name="feed_item_id" required defaultValue="">
                  <option value="">Select feed…</option>
                  {(feedItems ?? []).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.quantity_on_hand} {f.unit})
                    </option>
                  ))}
                </Select>
              </FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Log type" htmlFor="log_type">
                  <Select id="log_type" name="log_type" defaultValue="consumption">
                    <option value="consumption">Consumption</option>
                    <option value="purchase">Purchase</option>
                  </Select>
                </FormField>
                <FormField label="Quantity" htmlFor="quantity">
                  <Input id="quantity" name="quantity" type="number" step="0.1" required />
                </FormField>
                <FormField label="Date" htmlFor="feed_log_date">
                  <Input id="feed_log_date" name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
                </FormField>
                <FormField label="Cost (if purchase)" htmlFor="cost">
                  <Input id="cost" name="cost" type="number" step="0.01" />
                </FormField>
                <FormField label="Animal (optional)" htmlFor="feed_animal_id">
                  <Select id="feed_animal_id" name="animal_id" defaultValue="">
                    <option value="">— None —</option>
                    {(animals ?? []).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.tag_id}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="Batch (optional)" htmlFor="feed_batch_id">
                  <Select id="feed_batch_id" name="batch_id" defaultValue="">
                    <option value="">— None —</option>
                    {(batches ?? []).map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </Select>
                </FormField>
              </div>
              <FormField label="Supplier (if purchase)" htmlFor="supplier">
                <Input id="supplier" name="supplier" />
              </FormField>
              <Button type="submit" className="w-full" variant="accent">
                Log entry
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stock levels</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!feedItems || feedItems.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={Wheat} title="No feed items yet" description="Add a feed type above to start tracking stock." />
            </div>
          ) : (
            <Table>
              <Thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Type</Th>
                  <Th>On hand</Th>
                  <Th>Status</Th>
                </tr>
              </Thead>
              <tbody>
                {feedItems.map((f) => {
                  const low = f.low_stock_threshold !== null && f.quantity_on_hand <= f.low_stock_threshold;
                  return (
                    <Tr key={f.id}>
                      <Td className="font-medium text-foreground">{f.name}</Td>
                      <Td>{f.type ?? "—"}</Td>
                      <Td>
                        {f.quantity_on_hand} {f.unit}
                      </Td>
                      <Td>{low ? <Badge tone="danger">Low stock</Badge> : <Badge tone="primary">OK</Badge>}</Td>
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
          <CardTitle>Recent feed logs</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!logs || logs.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={Wheat} title="No feed logs yet" />
            </div>
          ) : (
            <Table>
              <Thead>
                <tr>
                  <Th>Date</Th>
                  <Th>Feed</Th>
                  <Th>Type</Th>
                  <Th>Quantity</Th>
                  <Th>Cost</Th>
                </tr>
              </Thead>
              <tbody>
                {logs.map((l) => {
                  const feed = l.feed_items as unknown as { name: string; unit: string } | null;
                  return (
                    <Tr key={l.id}>
                      <Td>{formatDate(l.date)}</Td>
                      <Td>{feed?.name ?? "—"}</Td>
                      <Td>
                        <Badge tone={l.log_type === "purchase" ? "accent" : "neutral"}>{titleCase(l.log_type)}</Badge>
                      </Td>
                      <Td>
                        {l.quantity} {feed?.unit}
                      </Td>
                      <Td>{formatCurrency(l.cost)}</Td>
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
          <CardTitle>Equipment &amp; supplies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={createEquipmentItem} className="flex flex-col gap-3 sm:flex-row">
            <Input name="name" placeholder="Item name" required className="flex-1" />
            <Input name="quantity" type="number" min={1} defaultValue={1} className="sm:w-28" />
            <Button type="submit" variant="secondary">
              Add
            </Button>
          </form>
          {!equipment || equipment.length === 0 ? (
            <EmptyState icon={Package} title="No equipment tracked yet" />
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {equipment.map((e) => (
                <li key={e.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-foreground">{e.name}</span>
                  <span className="text-foreground/60">×{e.quantity}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
