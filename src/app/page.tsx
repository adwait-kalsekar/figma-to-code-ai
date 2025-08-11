import { ComponentsTable } from "@/components/components-table";

type Item = {
  id: string;
  name: string;
  category: string;
  version: string;
  status: string;
  updatedAt: string;
};

type ApiResponse = {
  items: Item[];
  total: number;
  page: number;
  pageSize: number;
};

async function getData({
  page = 1,
  pageSize = 10,
  q = "",
}: { page?: number; pageSize?: number; q?: string } = {}) {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "";
  const url = new URL(`/api/components`, base);
  url.searchParams.set("page", String(page));
  url.searchParams.set("pageSize", String(pageSize));
  if (q) url.searchParams.set("q", q);

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load components");
  return (await res.json()) as ApiResponse;
}

export default async function HomePage() {
  const { items, total, page, pageSize } = await getData();

  return (
    <main className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white/90">UI Components</h2>
          <p className="text-sm text-slate-400">
            Fetched from a Next.js route (mock API) and rendered in a glassy
            table.
          </p>
        </div>
      </div>

      <div className="card-glass rounded-2xl p-6">
        <ComponentsTable
          initialItems={items}
          initialTotal={total}
          initialPage={page}
          initialPageSize={pageSize}
          baseUrl={process.env.NEXT_PUBLIC_BASE_URL ?? ""}
        />
      </div>
    </main>
  );
}
