import { NextResponse } from "next/server";

const FIGMA_API = "https://api.figma.com/v1";

function authHeaders() {
  const token = process.env.FIGMA_TOKEN;
  if (!token) throw new Error("FIGMA_TOKEN is not set");
  return { "X-FIGMA-TOKEN": token };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const teamId =
    (await url.searchParams.get("teamId")) || process.env.FIGMA_TEAM_ID;
  if (!teamId) {
    return NextResponse.json(
      { error: "teamId is required (or set FIGMA_TEAM_ID)" },
      { status: 400 },
    );
  }

  const r = await fetch(`${FIGMA_API}/teams/${teamId}/projects`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (!r.ok) {
    const text = await r.text();
    return NextResponse.json({ error: text }, { status: r.status });
  }
  const json = await r.json(); // { projects: [{id, name, ...}] }
  return NextResponse.json({ projects: json.projects ?? [] });
}
