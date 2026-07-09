import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { requireFarm } from "@/lib/farm";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { farm } = await requireFarm();

  return (
    <div className="flex min-h-svh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar farmName={farm.name} />
        <main className="flex-1 overflow-y-auto bg-background p-4 md:p-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
