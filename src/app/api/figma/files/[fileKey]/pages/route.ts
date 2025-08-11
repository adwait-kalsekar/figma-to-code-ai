/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";

const FIGMA_API = "https://api.figma.com/v1";
const headers = () => {
  const t = process.env.FIGMA_TOKEN;
  if (!t) throw new Error("FIGMA_TOKEN not set");
  return { "X-FIGMA-TOKEN": t };
};

export async function GET(
  _req: Request,
  { params }: { params: { fileKey: string } },
) {
  const { fileKey } = await params;

  const r = await fetch(`${FIGMA_API}/files/${fileKey}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!r.ok)
    return NextResponse.json({ error: await r.text() }, { status: r.status });

  const json = await r.json();
  const pages = (json.document?.children ?? [])
    .filter((n: any) => n.type === "CANVAS")
    .map((p: any) => ({ id: p.id as string, name: p.name as string }));

  return NextResponse.json({ pages });
}
