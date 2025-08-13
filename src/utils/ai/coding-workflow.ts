/* eslint-disable @typescript-eslint/no-explicit-any */
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";

const generatedCode = z.object({
  jsx: z.string().describe("The JSX code for the component"),
  css: z.string().describe("The CSS code for the component"),
});
export type GeneratedCode = z.infer<typeof generatedCode>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const codingWorkflowSchema = z.object({
  finalCode: generatedCode,
  iterationsRequired: z.number(),
});
type CodingWorkflow = z.infer<typeof codingWorkflowSchema>;

// Helper function to safely generate code with better error handling
async function safeGenerateCode(
  model: any,
  schema: any,
  systemPrompt: string,
  messages: any[],
): Promise<GeneratedCode> {
  const maxRetries = 3;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const { object: code } = await generateObject({
        model,
        schema,
        temperature: 0.1,
        maxOutputTokens: 4000,
        system: systemPrompt,
        messages,
      });

      // Validate the response
      if (!code.jsx || !code.css) {
        throw new Error("Invalid response: missing jsx or css fields");
      }

      return code;
    } catch (error) {
      console.warn(`Attempt ${attempt + 1} failed:`, error);

      if (attempt === maxRetries - 1) {
        throw new Error(
          `Failed to generate code after ${maxRetries} attempts: ${error}`,
        );
      }

      // Wait before retry
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }

  throw new Error("Unexpected error in safeGenerateCode");
}

export async function createCode({
  designSpec,
  codeSpec,
  figmaImageUrl,
}: {
  designSpec: string;
  codeSpec: string;
  figmaImageUrl: string;
}): Promise<CodingWorkflow> {
  let currentCode: GeneratedCode = {
    jsx: "",
    css: "",
  };
  let iterations = 0;
  const MAX_ITERATIONS = 3;

  console.log("Design Specification:", designSpec);
  console.log("Code Specification:", codeSpec);
  console.log("Figma Image URL:", figmaImageUrl);

  const codeGenerationPrompt = `You are a senior React Software Developer.

CRITICAL INSTRUCTIONS:
- You MUST respond with ONLY a valid JSON object
- The JSON must contain exactly two fields: "jsx" and "css"  
- Do NOT include any schema definitions, explanations, or additional text
- Do NOT prefix or suffix the JSON with any text
- Ensure the JSON is properly formatted and valid

Your task:
- Build highly reusable ReactJS components
- Use CSS for styling
- Name components appropriately for import/export
- Split into appropriate reusable components (buttons, headers, boxes, etc.)
- Return clean, maintainable code

Expected response format (EXACTLY):
{
  "jsx": "your complete jsx code here",
  "css": "your complete css code here"
}`;

  try {
    // Initial translation
    currentCode = await safeGenerateCode(
      openai("gpt-4o"),
      generatedCode,
      codeGenerationPrompt,
      [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Design Specification: ${designSpec}\n\nCode Specification: ${codeSpec}`,
            },
            {
              type: "image",
              image: new URL(figmaImageUrl),
            },
          ],
        },
      ],
    );

    // Evaluation-optimization loop
    while (iterations < MAX_ITERATIONS) {
      try {
        // Evaluate current translation
        const { object: evaluation } = await generateObject({
          model: openai("gpt-4o"),
          temperature: 0.1,
          schema: z.object({
            qualityScore: z.number().min(1).max(10),
            preservesDesign: z.boolean(),
            followsDesignSystem: z.boolean(),
            styleGuideAccuracy: z.boolean(),
            componentAccuracy: z.boolean(),
            codeAccuracy: z.boolean(),
            specificIssues: z.array(z.string()),
            improvementSuggestions: z.array(z.string()),
          }),
          system: `You are a senior software architect and frontend expert.

CRITICAL: Respond with ONLY a JSON object matching the evaluation schema. No additional text.

Evaluate the React code against the design specifications and provide structured feedback.`,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `
                    Evaluate this React code:
                    
                    JSX CODE:
                    ${currentCode.jsx}

                    CSS CODE:
                    ${currentCode.css}

                    Design Specification: ${designSpec}
                    Code Specification: ${codeSpec}

                    Rate the code on:
                    1. Overall quality (1-10)
                    2. Design preservation
                    3. Design system compliance
                    4. Styling accuracy
                    5. Component structure
                    6. Code accuracy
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
          evaluation.componentAccuracy &&
          evaluation.codeAccuracy
        ) {
          console.log("Quality threshold met, stopping iterations");
          break;
        }

        // Generate improved translation based on feedback
        const improvementPrompt = `You are a senior React Software Developer improving existing code.

CRITICAL INSTRUCTIONS:
- You MUST respond with ONLY a valid JSON object
- The JSON must contain exactly two fields: "jsx" and "css"
- Do NOT include any schema definitions, explanations, or additional text
- Do NOT prefix or suffix the JSON with any text
- Improve the code based on the feedback provided

Expected response format (EXACTLY):
{
  "jsx": "your improved jsx code here",
  "css": "your improved css code here"
}`;

        currentCode = await safeGenerateCode(
          openai("gpt-4o"),
          generatedCode,
          improvementPrompt,
          [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `
                    Improve this React code based on the feedback:

                    CURRENT JSX:
                    ${currentCode.jsx}

                    CURRENT CSS:
                    ${currentCode.css}

                    FEEDBACK:
                    Issues: ${evaluation.specificIssues.join(", ")}
                    Suggestions: ${evaluation.improvementSuggestions.join(", ")}

                    Design Specification: ${designSpec}
                    Code Specification: ${codeSpec}
                  `,
                },
                {
                  type: "image",
                  image: new URL(figmaImageUrl),
                },
              ],
            },
          ],
        );

        iterations++;
        console.log(`Completed iteration ${iterations}`);
      } catch (evaluationError) {
        console.warn(
          `Evaluation/improvement iteration ${iterations} failed:`,
          evaluationError,
        );
        break; // Exit the loop if evaluation fails
      }
    }

    return {
      finalCode: currentCode,
      iterationsRequired: iterations,
    };
  } catch (error) {
    console.error("Error in createCode:", error);
    throw new Error(
      `Code generation failed: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}
