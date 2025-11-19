'use server';

/**
 * @fileOverview Implements the Genkit flow for automated micro-gig verification using AI.
 *
 * - automatedMicroGigVerification - A function that handles the automated verification process.
 * - AutomatedMicroGigVerificationInput - The input type for the automatedMicroGigVerification function.
 * - AutomatedMicroGigVerificationOutput - The return type for the automatedMicroGigVerification function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomatedMicroGigVerificationInputSchema = z.object({
  submissionId: z.string().describe('The ID of the submission to verify.'),
  photoDataUri: z
    .string()
    .describe(
      'A photo submitted as proof, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected description
    ),
  gpsCoordinates: z.string().describe('The GPS coordinates of the submission.'),
  sensorData: z.string().optional().describe('IoT sensor data associated with the submission.'),
});
export type AutomatedMicroGigVerificationInput = z.infer<typeof AutomatedMicroGigVerificationInputSchema>;

const AutomatedMicroGigVerificationOutputSchema = z.object({
  verificationResult: z.object({
    isVerified: z.boolean().describe('Whether the submission is verified or not.'),
    confidenceScore: z
      .number()
      .describe('A confidence score indicating the reliability of the verification.'),
    feedback: z.string().describe('Feedback from the AI verification process.'),
  }),
});
export type AutomatedMicroGigVerificationOutput = z.infer<typeof AutomatedMicroGigVerificationOutputSchema>;

export async function automatedMicroGigVerification(input: AutomatedMicroGigVerificationInput): Promise<AutomatedMicroGigVerificationOutput> {
  return automatedMicroGigVerificationFlow(input);
}

const verificationPrompt = ai.definePrompt({
  name: 'verificationPrompt',
  input: {schema: AutomatedMicroGigVerificationInputSchema},
  output: {schema: AutomatedMicroGigVerificationOutputSchema},
  prompt: `You are an AI-powered micro-gig verification engine.

You will receive data from a farmer's submission, including a photo, GPS coordinates, and sensor data.

Analyze the data to determine if the farmer has successfully completed the micro-gig.

Consider the following:

- **Photo:** Analyze the photo for relevant evidence using computer vision. Use {{media url=photoDataUri}} to view the image.
- **GPS Coordinates:** Verify that the GPS coordinates are within the expected location for the gig.
- **Sensor Data:** Correlate sensor data with the expected values for the gig. (Sensor data: {{{sensorData}}})

Based on your analysis, provide a verification result, a confidence score (0-1), and feedback.

Submission ID: {{{submissionId}}}
GPS Coordinates: {{{gpsCoordinates}}}

Return the results in JSON format.
`,
});

const automatedMicroGigVerificationFlow = ai.defineFlow(
  {
    name: 'automatedMicroGigVerificationFlow',
    inputSchema: AutomatedMicroGigVerificationInputSchema,
    outputSchema: AutomatedMicroGigVerificationOutputSchema,
  },
  async input => {
    const {output} = await verificationPrompt(input);
    return output!;
  }
);
