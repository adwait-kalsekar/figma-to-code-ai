"use server";

import { prisma } from "@/lib/prisma";

export type SaveSpecsResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

export async function saveSpecsAction(input: {
  componentId: string;
  designMarkdown: string;
  codeMarkdown: string;
}): Promise<SaveSpecsResult> {
  try {
    const updated = await prisma.figmaComponent.update({
      where: { id: input.componentId },
      data: {
        // Upsert the optional 1:1 relations in a single round-trip
        designSpec: {
          upsert: {
            create: { markdown: input.designMarkdown },
            update: { markdown: input.designMarkdown },
          },
        },
        codeSpec: {
          upsert: {
            create: { markdown: input.codeMarkdown },
            update: { markdown: input.codeMarkdown },
          },
        },
      },
      select: { id: true },
    });

    return { ok: true, id: updated.id };
  } catch (e: unknown) {
    return { ok: false, error: (e as Error).message ?? "Failed to save specs" };
  }
}
