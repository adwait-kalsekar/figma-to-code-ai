// app/api/figma/projects/[projectId]/files/route.ts
import { NextResponse } from "next/server";

const FIGMA_API = "https://api.figma.com/v1";

function authHeaders() {
  const token = process.env.FIGMA_TOKEN;
  if (!token) throw new Error("FIGMA_TOKEN is not set");
  return { "X-FIGMA-TOKEN": token };
}

export async function GET(
  _req: Request,
  { params }: { params: { projectId: string } },
) {
  const { projectId } = await params;
  const r = await fetch(`${FIGMA_API}/projects/${projectId}/files`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (!r.ok) {
    const text = await r.text();
    return NextResponse.json({ error: text }, { status: r.status });
  }
  const json = await r.json(); // { files: [{ key, name, thumbnail_url, last_modified, ...}] }
  return NextResponse.json({ files: json.files ?? [] });
}
