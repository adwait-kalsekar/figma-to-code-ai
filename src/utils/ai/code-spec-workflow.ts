import { openai } from "@ai-sdk/openai";
import { generateText, generateObject } from "ai";
import { z } from "zod";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const codeSpecWorkflowSchema = z.object({
  finalCodeSpec: z.string(),
  iterationsRequired: z.number(),
});
type CodeSpecWorkflow = z.infer<typeof codeSpecWorkflowSchema>;

export async function createCodeSpec({
  designSpec,
  figmaImageUrl,
}: {
  designSpec: string;
  figmaImageUrl: string;
}): Promise<CodeSpecWorkflow> {
  let currentCodeSpec = "";
  let iterations = 0;
  const MAX_ITERATIONS = 3;

  // Initial translation
  const { text: codeSpec } = await generateText({
    model: openai("gpt-4o-mini"), // use small model for first attempt
    system:
      "You are a senior Software Architect and a specialist in Frontend Development.\n\nYou are given a design specification and a image. You need to provide a detailed code specification for the design.\n\nIdentify all the components from the design and the design system and styles used.\n\nPrepare a step by step instructions for the development of the design that developers can follow.\n\nDo not include any code in the response.",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Design Specification: ${JSON.stringify(
              designSpec,
              null,
              2,
            )}`,
          },
          {
            type: "image",
            image: new URL(figmaImageUrl),
          },
        ],
      },
    ],
  });

  currentCodeSpec = codeSpec;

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
        componentAccuracy: z.boolean(),
        specificIssues: z.array(z.string()),
        improvementSuggestions: z.array(z.string()),
      }),
      system:
        "You are an senior software architect proficient in Frontend Development and an expert in evaluating Code specifications.",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `
                Evaluate this code specification:
                
                Given Code Specification: ${currentCodeSpec}

                Design Specification: ${JSON.stringify(designSpec, null, 2)}

                Consider:
                1. Overall quality
                2. Preservation of design from the image
                3. Follows design system
                4. Accurately provides styling instructions
                5. Accurately provides component structures for reusable react components
                6. Accurately provides component instructions for the development of the design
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
      evaluation.styleGuideAccuracy &&
      evaluation.componentAccuracy
    ) {
      break;
    }

    // Generate improved translation based on feedback
    const { text: improvedCodeSpec } = await generateText({
      model: openai("gpt-4o"), // use a larger model
      system:
        "You are a senior Software Architect and a specialist in Frontend Development.\n\nYou are given a design specification and a image. You need to provide a detailed code specification for the design.\n\nIdentify all the components from the design and the design system and styles used.\n\nPrepare a step by step instructions for the development of the design that developers can follow.\n\nDo not include any code in the response. Improve upon the given code specification based on the feedback.",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `
                Improve the code specification based on the given feedback and the image.

                Current Code Specification: ${currentCodeSpec}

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

    currentCodeSpec = improvedCodeSpec;
    iterations++;
  }

  return {
    finalCodeSpec: currentCodeSpec,
    iterationsRequired: iterations,
  };
}
