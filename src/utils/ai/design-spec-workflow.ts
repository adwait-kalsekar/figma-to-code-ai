import { openai } from "@ai-sdk/openai";
import { generateText, generateObject } from "ai";
import { z } from "zod";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const designSpecWorkflowSchema = z.object({
  finalDesignSpec: z.string(),
  iterationsRequired: z.number(),
});
type DesignSpecWorkflow = z.infer<typeof designSpecWorkflowSchema>;

export async function createDesignSpec({
  figmaJson,
  figmaImageUrl,
}: {
  figmaJson: string;
  figmaImageUrl: string;
}): Promise<DesignSpecWorkflow> {
  let currentDesignSpec = "";
  let iterations = 0;
  const MAX_ITERATIONS = 3;

  // Initial translation
  const { text: designSpec } = await generateText({
    model: openai("gpt-4o-mini"), // use small model for first attempt
    system:
      "You are given an image from FIGMA and a JSON for the component from the FIGMA API. You need to provide a detailed design specification for the image.\n\nIdentify all the components from the image and the design system and styles used..\n\nInclude a style guide in the design specification.",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `JSON from FIGMA API: ${figmaJson}`,
          },
          {
            type: "image",
            image: new URL(figmaImageUrl),
          },
        ],
      },
    ],
  });

  currentDesignSpec = designSpec;

  // Evaluation-optimization loop
  while (iterations < MAX_ITERATIONS) {
    // Evaluate current translation
    const { object: evaluation } = await generateObject({
      model: openai("gpt-4o"), // use a larger model to evaluate
      schema: z.object({
        qualityScore: z.number().min(1).max(10),
        preservesDesign: z.boolean(),
        followsDesignSystem: z.boolean(),
        styleGuideAccuracy: z.boolean(),
        specificIssues: z.array(z.string()),
        improvementSuggestions: z.array(z.string()),
      }),
      system: "You are an expert in evaluating UI design specifications.",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `
                Evaluate this design specification:
                
                Given Design Specification: ${currentDesignSpec}

                Consider:
                1. Overall quality
                2. Preservation of design from the image
                3. Follows design system
                4. Accurately provides style guide
              `,
            },
            {
              type: "image",
              image: new URL(figmaImageUrl),
            },
          ],
        },
      ],
    });

    // Check if quality meets threshold
    if (
      evaluation.qualityScore >= 8 &&
      evaluation.preservesDesign &&
      evaluation.followsDesignSystem &&
      evaluation.styleGuideAccuracy
    ) {
      break;
    }

    // Generate improved translation based on feedback
    const { text: improvedDesignSpec } = await generateText({
      model: openai("gpt-4o"), // use a larger model
      system:
        "You are given an image from FIGMA and a JSON for the component from the FIGMA API. You need to provide a detailed design specification for the image.\n\nIdentify all the components from the image and the design system and styles used..\n\nInclude a style guide in the design specification.",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `
                Improve the design specification based on the given feedback and the image.

                Current Design Specification: ${currentDesignSpec}

                FEEDBACK START:
                
                ${evaluation.specificIssues.join("\n")}
                ${evaluation.improvementSuggestions.join("\n")}
                
                FEEDBACK END

              `,
            },
            {
              type: "image",
              image: new URL(figmaImageUrl),
            },
          ],
        },
      ],
    });

    currentDesignSpec = improvedDesignSpec;
    iterations++;
  }

  return {
    finalDesignSpec: currentDesignSpec,
    iterationsRequired: iterations,
  };
}
