import { NextResponse } from "next/server";

type Item = {
  id: string;
  name: string;
  category: string;
  version: string;
  status: string;
  updatedAt: string;
};

const data: Item[] = [
  {
    id: "btn",
    name: "Button",
    category: "Inputs",
    version: "1.4.0",
    status: "Stable",
    updatedAt: "2025-07-15",
  },
  {
    id: "tbl",
    name: "Table",
    category: "Data Display",
    version: "1.2.3",
    status: "Stable",
    updatedAt: "2025-07-03",
  },
  {
    id: "crd",
    name: "Card",
    category: "Layout",
    version: "1.1.0",
    status: "Stable",
    updatedAt: "2025-06-22",
  },
  {
    id: "mdl",
    name: "Dialog",
    category: "Overlays",
    version: "1.3.1",
    status: "Stable",
    updatedAt: "2025-05-11",
  },
  {
    id: "bad",
    name: "Badge",
    category: "Data Display",
    version: "1.0.6",
    status: "Stable",
    updatedAt: "2025-03-01",
  },
  {
    id: "inp",
    name: "Input",
    category: "Inputs",
    version: "1.2.0",
    status: "Stable",
    updatedAt: "2025-04-18",
  },
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1"));
  const pageSize = Math.min(
    100,
    Math.max(1, Number.parseInt(searchParams.get("pageSize") ?? "10")),
  );

  // Filter on server only when Search button submits `q`
  const filtered = q
    ? data.filter((i) =>
        [i.name, i.category, i.version, i.status]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
    : data;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);

  const start = (safePage - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return NextResponse.json({
    items,
    total,
    page: safePage,
    pageSize,
  });
}
