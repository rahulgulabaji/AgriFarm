'use server';
/**
 * @fileOverview An AI flow for estimating land acreage from a single image.
 *
 * - estimateAcreage - A function that handles the acreage estimation process.
 * - EstimateAcreageInput - The input type for the estimateAcreage function.
 * - EstimateAcreageOutput - The return type for the estimateAcreage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EstimateAcreageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a field of land, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EstimateAcreageInput = z.infer<typeof EstimateAcreageInputSchema>;

const EstimateAcreageOutputSchema = z.object({
  estimatedAcres: z.number().describe("The estimated acreage of the land in the photo. Provide a numerical estimate."),
  confidence: z.enum(['high', 'medium', 'low']).describe("The confidence level in the estimation."),
  analysis: z.string().describe("A brief analysis explaining how the estimate was derived, mentioning any visible landmarks or assumptions made for scale."),
});
export type EstimateAcreageOutput = z.infer<typeof EstimateAcreageOutputSchema>;


export async function estimateAcreage(input: EstimateAcreageInput): Promise<EstimateAcreageOutput> {
  return estimateAcreageFlow(input);
}

const acreagePrompt = ai.definePrompt({
  name: 'acreagePrompt',
  input: { schema: EstimateAcreageInputSchema },
  output: { schema: EstimateAcreageOutputSchema },
  prompt: `You are an expert geospatial analyst specializing in estimating land area from single, ground-level photographs.

You will be provided with a photo of a field. Your task is to:
1.  Analyze the image to identify the boundaries of the field and any visible landmarks (e.g., trees, fences, roads, buildings) that can be used to infer scale.
2.  Provide an 'estimatedAcres' value. This should be your best numerical guess of the visible land area in acres.
3.  State your 'confidence' level in this estimate (high, medium, or low). A wide-open, clearly-defined field would be high confidence. A partially obscured or complex terrain would be low confidence.
4.  Write a brief 'analysis' explaining your reasoning. For example: "The field appears to be roughly 300 feet wide and 600 feet deep, based on the apparent size of the fence posts and the tree line in the distance. This equates to approximately 4.1 acres. Confidence is medium due to lack of clear depth perception."

Here is the photo: {{media url=photoDataUri}}

Return the full analysis in a structured JSON format.
`,
});

const estimateAcreageFlow = ai.defineFlow(
  {
    name: 'estimateAcreageFlow',
    inputSchema: EstimateAcreageInputSchema,
    outputSchema: EstimateAcreageOutputSchema,
  },
  async (input) => {
    const { output } = await acreagePrompt(input);
    return output!;
  }
);
