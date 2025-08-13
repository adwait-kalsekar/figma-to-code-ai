/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "@/lib/prisma";
import { FigmaComponent, Prisma } from "../../../generated/prisma";

const FIGMA_API = "https://api.figma.com/v1";

export type FigmaComponentWithRelations = Prisma.FigmaComponentGetPayload<{
  include: {
    designSpec: { select: { id: true; markdown: true } };
    codeSpec: { select: { id: true; markdown: true } };
    codeFiles: {
      select: {
        id: true;
        fileType: true;
        code: true;
        createdAt: true;
        updatedAt: true;
      };
    };
  };
}>;

export type FigmaNodesResponse = {
  nodes: Record<
    string,
    {
      document: any;
      components?: Record<string, any>;
      styles?: Record<string, any>;
      schemaVersion: number;
    }
  >;
};

const fetchFigmaComponent = async (
  componentId: string,
): Promise<FigmaComponentWithRelations | null> => {
  return prisma.figmaComponent.findUnique({
    where: { id: componentId },
    include: {
      designSpec: { select: { id: true, markdown: true } },
      codeSpec: { select: { id: true, markdown: true } },
      codeFiles: {
        select: {
          id: true,
          fileType: true,
          code: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });
};

const fetchAllFigmaComponents = async (): Promise<FigmaComponent[]> => {
  return prisma.figmaComponent.findMany();
};

// URL node-ids use hyphens; REST API wants colons. Convert both ways.
const toApiNodeId = (id: string) => id.replace(/-/g, ":");
const toUrlNodeId = (id: string) => id.replace(/:/g, "-");
const slug = (s?: string) =>
  (s || "Design").trim().replace(/[^a-z0-9]+/gi, "-");

async function getFigmaNodeAndUrl(opts: {
  fileKey: string;
  nodeId: string; // "1:3" or "1-3"
  token: string; // PAT or OAuth token
  fileName?: string; // cosmetic in appUrl
  format?: "png" | "jpg" | "svg";
  scale?: number; // 1..4 (png/jpg)
  useAbsoluteBounds?: boolean; // export setting
  retryMs?: number; // retry delay if image is null
  maxRetries?: number; // retries if image is null
}) {
  const apiNodeId = toApiNodeId(opts.nodeId);

  // 1) Fetch node JSON
  const nodeRes = await fetch(
    `${FIGMA_API}/files/${encodeURIComponent(opts.fileKey)}/nodes?ids=${encodeURIComponent(apiNodeId)}`,
    { headers: { "X-Figma-Token": opts.token }, cache: "no-store" },
  );
  if (!nodeRes.ok) {
    const t = await nodeRes.text();
    throw new Error(`Figma /files/:key/nodes ${nodeRes.status}: ${t}`);
  }
  const raw = (await nodeRes.json()) as FigmaNodesResponse;
  const node = raw.nodes?.[apiNodeId];
  if (!node)
    throw new Error(`Node ${apiNodeId} not found in file ${opts.fileKey}`);

  // 2) Fetch rendered image URL for this node
  const params = new URLSearchParams({
    ids: apiNodeId,
    ...(opts.format ? { format: opts.format } : { format: "png" }),
    ...(opts.scale ? { scale: String(opts.scale) } : {}),
    ...(opts.useAbsoluteBounds ? { use_absolute_bounds: "true" } : {}),
  });

  const fetchImage = async () => {
    const imgRes = await fetch(
      `${FIGMA_API}/images/${encodeURIComponent(opts.fileKey)}?${params.toString()}`,
      { headers: { "X-Figma-Token": opts.token }, cache: "no-store" },
    );
    // The endpoint returns a map { images: { [nodeId]: string | null } }
    const imgJson = await imgRes.json();
    return imgJson?.images?.[apiNodeId] as string | null;
  };

  let imageUrl = await fetchImage();
  // Basic retry loop for transient nulls
  const retryMs = opts.retryMs ?? 400;
  const maxRetries = opts.maxRetries ?? 3;
  for (let i = 0; imageUrl == null && i < maxRetries; i++) {
    await new Promise((r) => setTimeout(r, retryMs));
    imageUrl = await fetchImage();
  }
  if (!imageUrl)
    throw new Error(`Figma /images did not return a URL for node ${apiNodeId}`);

  // 3) Build the app URL (optional, still useful)
  const appUrl = `https://www.figma.com/file/${encodeURIComponent(
    opts.fileKey,
  )}/${encodeURIComponent(slug(opts.fileName))}?node-id=${encodeURIComponent(toUrlNodeId(apiNodeId))}`;

  // Per your request, `url` is the S3 signed image URL
  return { apiNodeId, node, imageUrl, appUrl, raw };
}

export { fetchFigmaComponent, fetchAllFigmaComponents, getFigmaNodeAndUrl };
