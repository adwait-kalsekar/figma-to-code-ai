import { NextResponse } from "next/server";

const FIGMA_API = "https://api.figma.com/v1";
const headers = () => {
  const t = process.env.FIGMA_TOKEN;
  if (!t) throw new Error("FIGMA_TOKEN not set");
  return { "X-FIGMA-TOKEN": t };
};

type Node = {
  id: string;
  name: string;
  type: string;
  children?: Node[];
  componentId?: string; // on INSTANCE
};

type Item = {
  figmaNodeId: string;
  name: string;
  kind: NodeKind;
  mainComponentId?: string;
};
type NodeKind =
  | "COMPONENT"
  | "COMPONENT_SET"
  | "INSTANCE"
  | "SECTION"
  | "FRAME"
  | "GROUP";

type Groups = {
  components: Item[];
  componentSets: Item[];
  instances: Item[];
  sections: Item[];
  frames: Item[];
  groups: Item[];
};

function pushUnique(arr: Item[], it: Item, seen: Set<string>) {
  if (!seen.has(it.figmaNodeId)) {
    seen.add(it.figmaNodeId);
    arr.push(it);
  }
}

function walk(
  node: Node,
  acc: Groups,
  seen: Record<keyof Groups, Set<string>>,
) {
  switch (node.type) {
    case "COMPONENT":
      pushUnique(
        acc.components,
        { figmaNodeId: node.id, name: node.name, kind: "COMPONENT" },
        seen.components,
      );
      break;
    case "COMPONENT_SET":
      pushUnique(
        acc.componentSets,
        { figmaNodeId: node.id, name: node.name, kind: "COMPONENT_SET" },
        seen.componentSets,
      );
      break;
    case "INSTANCE":
      pushUnique(
        acc.instances,
        {
          figmaNodeId: node.id,
          name: node.name,
          kind: "INSTANCE",
          mainComponentId: node.componentId,
        },
        seen.instances,
      );
      break;
    case "SECTION":
      pushUnique(
        acc.sections,
        { figmaNodeId: node.id, name: node.name, kind: "SECTION" },
        seen.sections,
      );
      break;
    case "FRAME":
      pushUnique(
        acc.frames,
        { figmaNodeId: node.id, name: node.name, kind: "FRAME" },
        seen.frames,
      );
      break;
    case "GROUP":
      pushUnique(
        acc.groups,
        { figmaNodeId: node.id, name: node.name, kind: "GROUP" },
        seen.groups,
      );
      break;
    default:
      // ignore other types
      break;
  }
  node.children?.forEach((c) => walk(c as Node, acc, seen));
}

export async function GET(
  _req: Request,
  { params }: { params: { fileKey: string; pageKey: string } },
) {
  const { fileKey, pageKey } = await params;
  // Convert "0-1" -> "0:1" (global)
  const pageId = pageKey.replace(/-/g, ":");

  const r = await fetch(
    `${FIGMA_API}/files/${fileKey}/nodes?ids=${encodeURIComponent(pageId)}`,
    { headers: headers(), cache: "no-store" },
  );
  if (!r.ok)
    return NextResponse.json({ error: await r.text() }, { status: r.status });

  const json = await r.json();
  const pageNode = json.nodes?.[pageId];
  if (!pageNode) {
    const empty: Groups = {
      components: [],
      componentSets: [],
      instances: [],
      sections: [],
      frames: [],
      groups: [],
    };
    return NextResponse.json(empty);
  }

  const out: Groups = {
    components: [],
    componentSets: [],
    instances: [],
    sections: [],
    frames: [],
    groups: [],
  };
  const seen: Record<keyof Groups, Set<string>> = {
    components: new Set(),
    componentSets: new Set(),
    instances: new Set(),
    sections: new Set(),
    frames: new Set(),
    groups: new Set(),
  };

  // Fast-path maps from Figma (if provided on the page node)
  const compMap = (pageNode.components ?? {}) as Record<
    string,
    { name: string }
  >;
  const setMap = (pageNode.componentSets ?? {}) as Record<
    string,
    { name: string }
  >;
  for (const [figmaNodeId, meta] of Object.entries(compMap)) {
    pushUnique(
      out.components,
      { figmaNodeId, name: meta.name, kind: "COMPONENT" },
      seen.components,
    );
  }
  for (const [figmaNodeId, meta] of Object.entries(setMap)) {
    pushUnique(
      out.componentSets,
      { figmaNodeId, name: meta.name, kind: "COMPONENT_SET" },
      seen.componentSets,
    );
  }

  // Full traversal for SECTION/FRAME/GROUP/INSTANCE and any missed components
  const pageDoc: Node | undefined = pageNode.document;
  if (pageDoc) walk(pageDoc, out, seen);

  // Optional: sort each group by name
  (Object.keys(out) as (keyof Groups)[]).forEach((k) => {
    out[k].sort((a, b) => a.name.localeCompare(b.name));
  });

  return NextResponse.json(out);
}
