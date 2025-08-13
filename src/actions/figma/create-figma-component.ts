// app/(wherever)/actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import {
  createUiComponentSchema,
  type CreateUiComponentSchema,
} from "@/validators/figma/create-ui-component";
import { getFigmaNodeAndUrl } from "@/utils/figma/data-fetching";

export type CreateFigmaComponentResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

export async function createFigmaComponentAction(
  formData: CreateUiComponentSchema,
): Promise<CreateFigmaComponentResult> {
  try {
    const parsed = createUiComponentSchema.safeParse(formData);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues.map((e) => e.message).join(", "),
      };
    }

    const {
      projectId,
      projectName,
      fileKey,
      fileName,
      pageId,
      pageName,
      figmaNodeId, // NOTE: keep whatever form you receive (hyphen or colon) for your unique key
      figmaNodeKind,
      figmaNodeName,
      desiredName,
    } = parsed.data;

    const token = process.env.FIGMA_TOKEN;
    if (!token) {
      return { ok: false, error: "FIGMA_TOKEN env var is not set" };
    }

    // 1) Fetch the node JSON + a user-openable URL to that node
    const { node, imageUrl } = await getFigmaNodeAndUrl({
      fileKey,
      nodeId: figmaNodeId, // accepts "1:3" or "1-3"
      token,
      fileName, // only affects the pretty segment of the URL
    });

    // 2) Upsert the DB row; also store Figma JSON + URL
    const record = await prisma.figmaComponent.upsert({
      where: { fileKey_figmaNodeId: { fileKey, figmaNodeId } }, // uses your @@unique([fileKey, figmaNodeId])
      update: {
        projectId,
        projectName,
        fileName,
        pageId,
        pageName,
        figmaNodeId, // keep your existing key format for stability
        figmaNodeKind,
        figmaNodeName,
        desiredName,
        figmaComponentUrl: imageUrl,
        figmaComponentJson: JSON.stringify(node),
      },
      create: {
        projectId,
        projectName,
        fileKey,
        fileName,
        pageId,
        pageName,
        figmaNodeId,
        figmaNodeKind,
        figmaNodeName,
        desiredName,
        figmaComponentUrl: imageUrl,
        figmaComponentJson: JSON.stringify(node),
      },
      select: { id: true },
    });

    return { ok: true, id: record.id };
  } catch (err: unknown) {
    return { ok: false, error: (err as Error).message ?? "Unknown error" };
  }
}
