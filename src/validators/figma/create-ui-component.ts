import { z } from "zod";

const FigmaNodeKindEnum = z.enum([
  "COMPONENT",
  "COMPONENT_SET",
  "INSTANCE",
  "SECTION",
  "FRAME",
  "GROUP",
]);

export const createUiComponentSchema = z.object({
  projectId: z.string().min(1),
  projectName: z.string().min(1),
  fileKey: z.string().min(1),
  fileName: z.string().min(1),
  pageId: z.string().min(1),
  pageName: z.string().min(1),
  figmaNodeId: z.string().min(1),
  figmaNodeKind: FigmaNodeKindEnum,
  figmaNodeName: z.string().min(1),
  desiredName: z.string().min(1),
});

export type CreateUiComponentSchema = z.infer<typeof createUiComponentSchema>;
