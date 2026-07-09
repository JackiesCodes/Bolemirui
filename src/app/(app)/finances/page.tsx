import { Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireFarm } from "@/lib/farm";
import { createTransaction } from "@/lib/actions/finances";
import { FormField, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, Thead, Th, Td, Tr } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { ProfitChart } from "@/components/charts/profit-chart";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants";
import { formatCurrency, formatDate, titleCase } from "@/lib/utils";
import { TrendingUp, TrendingDown, Scale } from "lucide-react";

export default async function FinancesPage({
  searchParams,
}: {
  searchParams: Promise<{ animal_id?: string }>;
}) {
  const { animal_id } = await searchParams;
  const { farm } = await requireFarm();
  const supabase = await createClient();

  const [{ data: animals }, { data: txns }] = await Promise.all([
    supabase.from("animals").select("id, tag_id").eq("farm_id", farm.id).order("tag_id"),
    supabase
      .from("financial_transactions")
      .select("*, animals(tag_id)")
      .eq("farm_id", farm.id)
      .order("date", { ascending: false })
      .limit(500),
  ]);

  const all = txns ?? [];
  const totalIncome = all.filter((t) => t.txn_type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = all.filter((t) => t.txn_type === "expense").reduce((s, t) => s + Number(t.amount), 0);

  const now = new Date();
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString("en-US", { month: "short" }) };
  });
  const chartData = months.map(({ key, label }) => {
    const [y, m] = key.split("-").map(Number);
    const income = all
      .filter((t) => t.txn_type === "income" && new Date(t.date).getFullYear() === y && new Date(t.date).getMonth() === m)
      .reduce((s, t) => s + Number(t.amount), 0);
    const expense = all
      .filter((t) => t.txn_type === "expense" && new Date(t.date).getFullYear() === y && new Date(t.date).getMonth() === m)
      .reduce((s, t) => s + Number(t.amount), 0);
    return { month: label, income, expense };
  });

  const byCategory = all.reduce<Record<string, number>>((acc, t) => {
    const sign = t.txn_type === "expense" ? 1 : 0;
    if (sign) acc[t.category] = (acc[t.category] ?? 0) + Number(t.amount);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Finances</h1>
        <p className="text-sm text-foreground/60">Track expenses, income, and profitability across the farm.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total income" value={formatCurrency(totalIncome)} icon={TrendingUp} tone="primary" />
        <StatCard label="Total expenses" value={formatCurrency(totalExpense)} icon={TrendingDown} tone="accent" />
        <StatCard label="Net profit" value={formatCurrency(totalIncome - totalExpense)} icon={Scale} tone={totalIncome >= totalExpense ? "primary" : "danger"} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly income vs. expense</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfitChart data={chartData} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Log transaction</CardTitle>
          </CardHeader>
          <CardContent>
            <TransactionForm animals={animals ?? []} defaultAnimalId={animal_id} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expenses by category</CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(byCategory).length === 0 ? (
              <p className="text-sm text-foreground/50">No expenses logged yet.</p>
            ) : (
              <ul className="space-y-3">
                {Object.entries(byCategory)
                  .sort((a, b) => b[1] - a[1])
                  .map(([category, amount]) => (
                    <li key={category} className="flex items-center justify-between text-sm">
                      <span className="text-foreground/70">{category}</span>
                      <span className="font-semibold text-foreground">{formatCurrency(amount)}</span>
                    </li>
                  ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent transactions</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {all.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={Wallet} title="No transactions logged yet" />
            </div>
          ) : (
            <Table>
              <Thead>
                <tr>
                  <Th>Date</Th>
                  <Th>Type</Th>
                  <Th>Category</Th>
                  <Th>Animal</Th>
                  <Th>Amount</Th>
                </tr>
              </Thead>
              <tbody>
                {all.slice(0, 50).map((t) => {
                  const animal = t.animals as unknown as { tag_id: string } | null;
                  return (
                    <Tr key={t.id}>
                      <Td>{formatDate(t.date)}</Td>
                      <Td>
                        <Badge tone={t.txn_type === "income" ? "primary" : "danger"}>{titleCase(t.txn_type)}</Badge>
                      </Td>
                      <Td>{t.category}</Td>
                      <Td>{animal?.tag_id ?? "—"}</Td>
                      <Td>{formatCurrency(t.amount)}</Td>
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

function TransactionForm({ animals, defaultAnimalId }: { animals: { id: string; tag_id: string }[]; defaultAnimalId?: string }) {
  return (
    <form action={createTransaction} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Type" htmlFor="txn_type">
          <Select id="txn_type" name="txn_type" defaultValue="expense">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>
        </FormField>
        <FormField label="Category" htmlFor="category">
          <Input id="category" name="category" required list="category-options" placeholder="e.g. Feed" />
          <datalist id="category-options">
            {[...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormField>
        <FormField label="Amount" htmlFor="amount">
          <Input id="amount" name="amount" type="number" step="0.01" required />
        </FormField>
        <FormField label="Date" htmlFor="txn_date">
          <Input id="txn_date" name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
        </FormField>
      </div>
      <FormField label="Animal (optional)" htmlFor="txn_animal_id">
        <Select id="txn_animal_id" name="animal_id" defaultValue={defaultAnimalId ?? ""}>
          <option value="">— None —</option>
          {animals.map((a) => (
            <option key={a.id} value={a.id}>
              {a.tag_id}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label="Description" htmlFor="description">
        <Textarea id="description" name="description" />
      </FormField>
      <Button type="submit" className="w-full">
        Log transaction
      </Button>
    </form>
  );
}
