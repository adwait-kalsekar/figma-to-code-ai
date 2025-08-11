"use server";

import { prisma } from "@/lib/prisma";
import {
  createUiComponentSchema,
  type CreateUiComponentSchema,
} from "@/validators/figma/create-ui-component";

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
      figmaNodeId,
      figmaNodeKind,
      figmaNodeName,
      desiredName,
    } = parsed.data;

    // Upsert so repeated saves update the record instead of erroring on unique constraint
    const record = await prisma.figmaComponent.upsert({
      where: { fileKey_figmaNodeId: { fileKey, figmaNodeId } },
      update: {
        projectId,
        projectName,
        fileName,
        pageId,
        pageName,
        figmaNodeId,
        figmaNodeKind,
        figmaNodeName,
        desiredName,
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
      },
    });

    return { ok: true, id: record.id };
  } catch (err: unknown) {
    return { ok: false, error: (err as Error).message ?? "Unknown error" };
  }
}
