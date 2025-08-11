import { NextResponse } from "next/server";

const FIGMA_API = "https://api.figma.com/v1";

function authHeaders() {
  const token = process.env.FIGMA_TOKEN;
  if (!token) throw new Error("FIGMA_TOKEN is not set");
  return { "X-FIGMA-TOKEN": token };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const fileKey = url.searchParams.get("fileKey");
  const ids = url.searchParams.get("ids"); // comma-separated node IDs
  const format = url.searchParams.get("format") || "png";
  const scale = url.searchParams.get("scale") || "2";

  if (!fileKey || !ids) {
    return NextResponse.json(
      { error: "fileKey and ids are required" },
      { status: 400 },
    );
  }

  const ep = `${FIGMA_API}/images/${fileKey}?ids=${encodeURIComponent(
    ids,
  )}&format=${format}&scale=${scale}`;
  const r = await fetch(ep, { headers: authHeaders(), cache: "no-store" });
  if (!r.ok) {
    const text = await r.text();
    return NextResponse.json({ error: text }, { status: r.status });
  }
  const json = await r.json(); // { images: { [nodeId]: url } }
  return NextResponse.json(json);
}
