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
  gigId: z.string().optional().describe('The ID of the gig this submission is for.'),
  photoDataUri: z
    .string()
    .describe(
      "A photo submitted as proof, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  gpsData: z.string().describe('GPS coordinates of the submission.'),
  sensorData: z.string().describe('IoT sensor data related to the submission.'),
  task: z.string().optional().describe('The task being performed, e.g., "ai-disease-pest-early-detection" or "verify-gig".'),
});
export type VerifyProofInput = z.infer<typeof VerifyProofInputSchema>;

const VerifyProofOutputSchema = z.object({
  confidenceScore: z.number().describe('The confidence score of the verification or analysis (0-1). For crop health scoring, this represents the health score (0-1).'),
  isVerified: z.boolean().describe('Whether the proof is verified or if the analysis was successful.'),
  reason: z.string().describe('A detailed reason for the verification result or the output of the analysis.'),
});
export type VerifyProofOutput = z.infer<typeof VerifyProofOutputSchema>;

export async function verifyProof(input: VerifyProofInput): Promise<VerifyProofOutput> {
  return verifyProofFlow(input);
}

const verifyProofPrompt = ai.definePrompt({
  name: 'verifyProofPrompt',
  input: {schema: VerifyProofInputSchema},
  output: {schema: VerifyProofOutputSchema},
  prompt: `You are an AI-powered analysis engine for the AgriGigs platform. Your role is to perform different tasks based on the 'task' input parameter.

Here's the submitted information:
- Gig ID: {{{gigId}}}
- Photo: {{media url=photoDataUri}}
- GPS Data: {{{gpsData}}}
- Sensor Data: {{{sensorData}}}
- Task: {{{task}}}

Your instructions depend on the value of the 'task' parameter:

- If task is "verify-gig":
  You are a VERIFICATION engine. Your goal is to determine if a farmer has completed a micro-gig.
  - Analyze the photo for evidence of the completed task.
  - Check for image manipulation, duplicates, or screen captures.
  - Correlate GPS data with expected location.
  - Cross-check sensor data.
  - Based on this, set 'isVerified' to true or false and provide a 'reason' for your decision. The reason should be concise and clear to the farmer. Calculate a 'confidenceScore' for your verification.

- If task is "ai-disease-pest-early-detection":
  You are a plant DIAGNOSIS engine. Your goal is to identify diseases or pests.
  - Analyze the photo to identify any signs of plant disease or pest infestation.
  - In the 'reason' field, provide your diagnosis. Be specific (e.g., "The leaves show signs of powdery mildew," or "Aphids are visible on the stem."). If the plant looks healthy, state that.
  - Set 'isVerified' to true if the plant is healthy, and false if you detect a problem.
  - The 'confidenceScore' should reflect your certainty in the diagnosis.

- If task is "ai-crop-stage-recognition":
   You are a crop stage RECOGNITION engine.
   - Analyze the photo to determine the crop's growth stage (e.g., germination, vegetative, flowering, fruiting).
   - In the 'reason' field, state the identified growth stage.
   - Set 'isVerified' to true.
   - The 'confidenceScore' should reflect your certainty.

- If task is "crop-health-scoring":
    You are a crop HEALTH SCORING engine. Your goal is to detect the health of a plant leaf from an image.
    - Analyze the photo of the leaf.
    - In the 'reason' field, provide your diagnosis by choosing ONE of the following statuses: "healthy", "diseased", "nutrient_deficiency", or "yellowing".
    - Based on your analysis, compute a 'healthScore' from 0.0 to 1.0 (where 1.0 is perfectly healthy). Set this score as the 'confidenceScore'.
    - Set 'isVerified' to true if the health score is above 0.7, otherwise false.

- If 'task' is not specified or unknown, default to the "verify-gig" behavior.

Output a JSON object with the following keys: confidenceScore, isVerified, reason. Make sure that the reason is only one or two words from the specified list for the health scoring task.
`,
});

const verifyProofFlow = ai.defineFlow(
  {
    name: 'verifyProofFlow',
    inputSchema: VerifyProofInputSchema,
    outputSchema: VerifyProofOutputSchema,
  },
  async input => {
    const {output} = await verifyProofPrompt(input);
    return output!;
  }
);
