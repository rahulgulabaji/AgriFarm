'use server';

/**
 * @fileOverview Verification engine that uses AI and rules to evaluate submitted proofs.
 *
 * - verifyProof - A function that handles the proof verification process.
 * - VerifyProofInput - The input type for the verifyProof function.
 * - VerifyProofOutput - The return type for the verifyProof function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifyProofInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo submitted as proof, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  gpsData: z.string().describe('GPS coordinates of the submission.'),
  sensorData: z.string().describe('IoT sensor data related to the submission.'),
});
export type VerifyProofInput = z.infer<typeof VerifyProofInputSchema>;

const VerifyProofOutputSchema = z.object({
  confidenceScore: z.number().describe('The confidence score of the verification.'),
  isVerified: z.boolean().describe('Whether the proof is verified or not.'),
  reason: z.string().describe('The reason for the verification result.'),
});
export type VerifyProofOutput = z.infer<typeof VerifyProofOutputSchema>;

export async function verifyProof(input: VerifyProofInput): Promise<VerifyProofOutput> {
  return verifyProofFlow(input);
}

const verifyProofPrompt = ai.definePrompt({
  name: 'verifyProofPrompt',
  input: {schema: VerifyProofInputSchema},
  output: {schema: VerifyProofOutputSchema},
  prompt: `You are an AI-powered verification engine that evaluates submitted proofs for micro-gigs.

You will receive a photo, GPS data, and sensor data. Your task is to determine if the proof is valid and assign a confidence score.

Here's the submitted information:

Photo: {{media url=photoDataUri}}
GPS Data: {{{gpsData}}}
Sensor Data: {{{sensorData}}}

Consider the following factors:

- Image forensics: Check for duplicate or manipulated images.
- ML model: Analyze the image for crop-stage and lesion detection.
- Telemetry data: Cross-check sensor data with the submission.

Based on your analysis, provide a confidence score (0-1) and a boolean value indicating whether the proof is verified.
Also, provide a reason for your verification result.

Output a JSON object with the following keys: confidenceScore, isVerified, reason. Make sure that the reason is only a few sentences long.
`,
});

const verifyProofFlow = ai.defineFlow(
  {
    name: 'verifyProofFlow',
    inputSchema: VerifyProofInputSchema,
    outputSchema: VerifyProofOutputSchema,
  },
  async input => {
    // Implement the verification logic here.
    // This is a placeholder implementation.
    const {output} = await verifyProofPrompt(input);
    return output!;
  }
);
