"use server";

import { createDesignSpec } from "@/utils/ai/design-spec-workflow";
import { createCodeSpec } from "@/utils/ai/code-spec-workflow";
import { createCode } from "@/utils/ai/coding-workflow";
import { fetchFigmaComponent } from "@/utils/figma/data-fetching";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { CodeFileType } from "../../../generated/prisma";

export async function generateDesignSpec({
  figmaComponentId,
}: {
  figmaComponentId: string;
}): Promise<{ markdown: string }> {
  const figmaComponent = await fetchFigmaComponent(figmaComponentId);
  if (!figmaComponent) {
    throw new Error("Figma component not found");
  }
  const { finalDesignSpec } = await createDesignSpec({
    figmaJson: figmaComponent.figmaComponentJson,
    figmaImageUrl: figmaComponent.figmaComponentUrl,
  });

  await prisma.figmaComponent.update({
    where: { id: figmaComponent.id },
    data: {
      designSpec: {
        upsert: {
          update: { markdown: finalDesignSpec },
          create: { markdown: finalDesignSpec },
        },
      },
    },
  });

  revalidatePath(`/ui-components/${figmaComponent.id}`);

  // Also return data for instant UI update
  return { markdown: finalDesignSpec };
}

export async function generateCodeSpec({
  figmaComponentId,
}: {
  figmaComponentId: string;
}): Promise<{ markdown: string }> {
  const figmaComponent = await fetchFigmaComponent(figmaComponentId);
  if (!figmaComponent) {
    throw new Error("Figma component not found");
  }

  if (!figmaComponent.designSpec?.markdown) {
    throw new Error("Design spec not found");
  }

  const { finalCodeSpec } = await createCodeSpec({
    figmaImageUrl: figmaComponent.figmaComponentUrl,
    designSpec: figmaComponent.designSpec.markdown,
  });

  await prisma.figmaComponent.update({
    where: {
      id: figmaComponent.id,
    },
    data: {
      codeSpec: {
        upsert: {
          update: { markdown: finalCodeSpec },
          create: { markdown: finalCodeSpec },
        },
      },
    },
  });

  revalidatePath(`/ui-components/${figmaComponent.id}`);

  return { markdown: finalCodeSpec };
}

export async function generateCode({
  figmaComponentId,
  instructions,
}: {
  figmaComponentId: string;
  instructions?: string; // <-- new
}): Promise<{ jsx: string; css: string }> {
  const figmaComponent = await fetchFigmaComponent(figmaComponentId);
  if (!figmaComponent) throw new Error("Figma component not found");
  if (!figmaComponent.designSpec?.markdown)
    throw new Error("Design spec not found");
  if (!figmaComponent.codeSpec?.markdown)
    throw new Error("Code spec not found");

  // Safely merge user instructions into the code spec without changing createCode's shape
  const effectiveCodeSpec =
    figmaComponent.codeSpec.markdown +
    (instructions?.trim()
      ? `

### Additional Instructions
${instructions.trim()}`
      : "");

  const { finalCode } = await createCode({
    designSpec: figmaComponent.designSpec.markdown,
    codeSpec: effectiveCodeSpec,
    figmaImageUrl: figmaComponent.figmaComponentUrl,
  });

  // Save generated files
  await prisma.$transaction(async (tx) => {
    await tx.codeFile.deleteMany({
      where: {
        componentId: figmaComponent.id,
        fileType: { in: [CodeFileType.JSX, CodeFileType.CSS] },
      },
    });

    const creates: Array<{
      componentId: string;
      fileType: CodeFileType;
      code: string;
    }> = [];

    if (finalCode.jsx?.trim()) {
      creates.push({
        componentId: figmaComponent.id,
        fileType: CodeFileType.JSX,
        code: finalCode.jsx,
      });
    }

    if (finalCode.css?.trim()) {
      creates.push({
        componentId: figmaComponent.id,
        fileType: CodeFileType.CSS,
        code: finalCode.css,
      });
    }

    if (creates.length > 0) {
      await tx.codeFile.createMany({ data: creates });
    }
  });

  revalidatePath(`/ui-components/${figmaComponent.id}`);
  return finalCode;
}
