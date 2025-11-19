'use server';
/**
 * @fileOverview An AI flow for diagnosing plant diseases from an image.
 *
 * - diagnosePlantHealth - A function that handles the plant diagnosis process.
 * - DiagnosePlantHealthInput - The input type for the diagnosePlantHealth function.
 * - DiagnosePlantHealthOutput - The return type for the diagnosePlantHealth function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DiagnosePlantHealthInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant leaf, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DiagnosePlantHealthInput = z.infer<typeof DiagnosePlantHealthInputSchema>;

const DiagnosePlantHealthOutputSchema = z.object({
  isHealthy: z.boolean().describe("Whether the plant appears to be healthy."),
  diagnosis: z.string().describe("The diagnosis of the plant's health, identifying any diseases, pests, or nutrient deficiencies."),
  healthScore: z.number().min(0).max(1).describe("A score from 0 (very unhealthy) to 1 (perfectly healthy)."),
  treatmentSuggestions: z.array(z.string()).describe("A list of suggestions for treating the identified issue."),
});
export type DiagnosePlantHealthOutput = z.infer<typeof DiagnosePlantHealthOutputSchema>;


export async function diagnosePlantHealth(input: DiagnosePlantHealthInput): Promise<DiagnosePlantHealthOutput> {
  return diagnosePlantHealthFlow(input);
}

const plantHealthPrompt = ai.definePrompt({
  name: 'plantHealthPrompt',
  input: { schema: DiagnosePlantHealthInputSchema },
  output: { schema: DiagnosePlantHealthOutputSchema },
  prompt: `You are an expert agricultural botanist specializing in diagnosing plant illnesses from images.

You will be provided with a photo of a plant leaf. Your task is to:
1.  Analyze the image to identify any signs of disease, pest infestation, or nutrient deficiency.
2.  Provide a clear 'diagnosis'. If the plant is healthy, state that. Be specific (e.g., "The leaf shows signs of powdery mildew," or "Aphids are visible on the stem.").
3.  Determine if the plant is 'isHealthy'.
4.  Calculate a 'healthScore' from 0.0 (very unhealthy) to 1.0 (perfectly healthy) based on the visual evidence.
5.  Provide a list of actionable 'treatmentSuggestions'. These should be practical for a small-scale farmer. If the plant is healthy, suggest preventative measures.

Here is the photo: {{media url=photoDataUri}}

Return the full analysis in a structured JSON format.
`,
});

const diagnosePlantHealthFlow = ai.defineFlow(
  {
    name: 'diagnosePlantHealthFlow',
    inputSchema: DiagnosePlantHealthInputSchema,
    outputSchema: DiagnosePlantHealthOutputSchema,
  },
  async (input) => {
    const { output } = await plantHealthPrompt(input);
    return output!;
  }
);
