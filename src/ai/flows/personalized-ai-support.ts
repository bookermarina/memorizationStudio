'use server';

/**
 * @fileOverview This file defines the Personalized AI Support flow, which provides encouraging feedback and adjusts memorization techniques based on user performance.
 *
 * - personalizedAISupport - A function that initiates the personalized AI support flow.
 * - PersonalizedAISupportInput - The input type for the personalizedAISupport function.
 * - PersonalizedAISupportOutput - The return type for the personalizedAISupport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedAISupportInputSchema = z.object({
  userProfile: z
    .string()
    .describe(
      'The user profile including preferred Bible version, progress, and notes. Stored in local storage.'
    ),
  verseText: z.string().describe('The verse text the user is memorizing.'),
  userPerformance: z
    .string()
    .describe('A description of the users performance, including struggles.'),
  memorizationTechnique: z
    .string()
    .describe(
      'The current memorization technique being used (e.g., spaced repetition, etc.).'
    ),
});
export type PersonalizedAISupportInput = z.infer<typeof PersonalizedAISupportInputSchema>;

const PersonalizedAISupportOutputSchema = z.object({
  feedback: z.string().describe('Encouraging feedback for the user.'),
  adjustedTechnique: z
    .string()
    .describe(
      'The adjusted memorization technique based on user performance and struggles.'
    ),
  aiNotes: z.string().describe('AI notes on the users progress.'),
});
export type PersonalizedAISupportOutput = z.infer<typeof PersonalizedAISupportOutputSchema>;

export async function personalizedAISupport(input: PersonalizedAISupportInput): Promise<PersonalizedAISupportOutput> {
  return personalizedAISupportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedAISupportPrompt',
  input: {schema: PersonalizedAISupportInputSchema},
  output: {schema: PersonalizedAISupportOutputSchema},
  prompt: `You are an encouraging AI assistant helping the user memorize Bible verses. 

Based on the user's profile, current verse, performance, and current technique, provide encouraging feedback and suggest an adjusted memorization technique if necessary.

User Profile: {{{userProfile}}}
Current Verse: {{{verseText}}}
User Performance: {{{userPerformance}}}
Current Technique: {{{memorizationTechnique}}}

Provide feedback that is positive and supportive. If the user is struggling, suggest a simpler technique or offer encouragement. Update the AI notes with any relevant observations.

Output your response in JSON format:
{
  "feedback": "Encouraging feedback",
  "adjustedTechnique": "New memorization technique or the same if no change is needed",
  "aiNotes": "Updated notes on the users progress"
}
`,
});

const personalizedAISupportFlow = ai.defineFlow(
  {
    name: 'personalizedAISupportFlow',
    inputSchema: PersonalizedAISupportInputSchema,
    outputSchema: PersonalizedAISupportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
