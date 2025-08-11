"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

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

export function ComponentsTable({
  initialItems,
  initialTotal,
  initialPage = 1,
  initialPageSize = 10,
  baseUrl = "",
}: {
  initialItems: Item[];
  initialTotal: number;
  initialPage?: number;
  initialPageSize?: number;
  baseUrl?: string;
}) {
  const [items, setItems] = React.useState<Item[]>(initialItems);
  const [total, setTotal] = React.useState(initialTotal);
  const [page, setPage] = React.useState(initialPage);
  const [pageSize, setPageSize] = React.useState(initialPageSize);
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  async function fetchPage(nextPage: number, nextPageSize: number, q: string) {
    setLoading(true);
    try {
      const url = new URL(`/api/components`, baseUrl);
      url.searchParams.set("page", String(nextPage));
      url.searchParams.set("pageSize", String(nextPageSize));
      if (q) url.searchParams.set("q", q);

      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load components");
      const data: ApiResponse = await res.json();

      setItems(data.items);
      setTotal(data.total);
      setPage(data.page);
      setPageSize(data.pageSize);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch() {
    // reset to page 1 and fetch from API; no filtering while typing
    fetchPage(1, pageSize, query);
  }

  function goToPage(p: number) {
    if (p < 1 || p > totalPages || p === page) return;
    fetchPage(p, pageSize, query);
  }

  function changePageSize(newSize: number) {
    fetchPage(1, newSize, query);
  }

  // simple range for page buttons (1 … current±2 … last)
  function pageNumbers() {
    const nums = new Set<number>([1, totalPages, page]);
    for (let i = page - 2; i <= page + 2; i++)
      if (i > 1 && i < totalPages) nums.add(i);
    return Array.from(nums).sort((a, b) => a - b);
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search components…"
            className={cn(
              "h-11 w-full max-w-sm rounded-2xl px-4 text-sm",
              "bg-white/5 placeholder:text-slate-400 border border-white/10",
              "focus:outline-none focus:ring-2 focus:ring-indigo-500/50",
            )}
          />
          <Button
            variant="outline"
            onClick={handleSearch}
            disabled={loading}
            className="hidden sm:inline-flex"
          >
            {loading ? "Searching…" : "Search"}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-400">Rows:</span>
          <select
            value={pageSize}
            onChange={(e) => changePageSize(Number(e.target.value))}
            className="h-9 rounded-xl bg-white/5 text-sm text-white px-3 border border-white/10"
          >
            {[10, 20, 50, 100].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-white/10">
        <Table>
          <TableHeader>
            <TableRow className="bg-white/5">
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: Math.min(pageSize, 10) }).map((_, i) => (
                <TableRow key={`sk-${i}`}>
                  <TableCell
                    className="animate-pulse h-5 bg-white/5 rounded"
                    colSpan={5}
                  />
                </TableRow>
              ))
            ) : items.length ? (
              items.map((item) => (
                <TableRow
                  key={item.id}
                  onClick={() => {
                    router.push(`/ui-components/${item.id}`);
                  }}
                >
                  <TableCell className="font-medium text-white/95">
                    {item.name}
                  </TableCell>
                  <TableCell className="text-slate-300/90">
                    {item.category}
                  </TableCell>
                  <TableCell className="text-slate-300/90">
                    {item.version}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-300">
                      {item.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-slate-400">
                    {new Date(item.updatedAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-slate-400 py-8"
                >
                  No results
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          <TableCaption className="text-slate-400">
            {total ? `Showing ${from}-${to} of ${total}` : "—"}
          </TableCaption>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          disabled={page <= 1 || loading}
          onClick={() => goToPage(page - 1)}
        >
          Prev
        </Button>

        <div className="flex items-center gap-1">
          {pageNumbers().map((n, idx, arr) => {
            const prev = arr[idx - 1];
            const needsDots = prev && n - prev > 1;
            return (
              <React.Fragment key={n}>
                {needsDots && <span className="px-2 text-slate-500">…</span>}
                <button
                  onClick={() => goToPage(n)}
                  disabled={loading}
                  className={cn(
                    "h-9 min-w-9 px-3 rounded-lg text-sm",
                    n === page
                      ? "bg-indigo-500/20 text-indigo-200 border border-indigo-500/30"
                      : "bg-white/5 text-white/80 hover:bg-white/10 border border-white/10",
                  )}
                >
                  {n}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        <Button
          variant="outline"
          disabled={page >= totalPages || loading}
          onClick={() => goToPage(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
