'use server';

/**
 * @fileOverview Implements voice-based verse memorization using Genkit.
 *
 * - voiceMemorization - Main function to start voice-based memorization.
 * - VoiceMemorizationInput - Input type for voiceMemorization function.
 * - VoiceMemorizationOutput - Output type for voiceMemorization function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const VoiceMemorizationInputSchema = z.object({
  verseReference: z.string().describe('The verse reference to memorize (e.g., John 3:16).'),
  userUtterance: z.string().describe('The user spoken utterance, transcribed to text.'),
  bibleVersion: z.string().default('ESV').describe('The Bible version to use (e.g., ESV, NIV).'),
  memorizationTechnique: z
    .enum(['repetition', 'spacedRepetition', 'keywordMnemonics'])
    .default('repetition')
    .describe('The memorization technique to use.'),
});
export type VoiceMemorizationInput = z.infer<typeof VoiceMemorizationInputSchema>;

const VoiceMemorizationOutputSchema = z.object({
  aiResponse: z.string().describe('The AI response to the user, providing guidance or feedback.'),
  isCorrect: z.boolean().optional().describe('Whether the user recited the verse correctly.'),
  audioResponse: z.string().optional().describe('The AI response as an audio data URI.'),
});
export type VoiceMemorizationOutput = z.infer<typeof VoiceMemorizationOutputSchema>;

// This schema defines what the LLM prompt is expected to return.
const VoiceMemorizationPromptOutputSchema = z.object({
  aiResponse: z.string().describe('The AI response to the user, providing guidance or feedback.'),
  isCorrect: z.boolean().optional().describe('Whether the user recited the verse correctly.'),
});


export async function voiceMemorization(input: VoiceMemorizationInput): Promise<VoiceMemorizationOutput> {
  return voiceMemorizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceMemorizationPrompt',
  input: {schema: VoiceMemorizationInputSchema},
  // The prompt now returns the text response and correctness, not the audio.
  output: {schema: VoiceMemorizationPromptOutputSchema},
  prompt: `You are a supportive and encouraging AI verse memorization assistant.

The user is trying to memorize the verse: {{{verseReference}}} from the {{{bibleVersion}}} Bible.

Technique in use: {{{memorizationTechnique}}}

User said: {{{userUtterance}}}

Respond with appropriate next steps, encouragement, and whether they recited the verse correctly.
If using keywordMnemonics provide an appropriate set of keywords to help the user. If the user is struggling, offer a simpler approach or prompt.

Structure your response in a conversational manner. If the user asks you a question, answer it.
Be encouraging and helpful.
`,
});

const voiceMemorizationFlow = ai.defineFlow(
  {
    name: 'voiceMemorizationFlow',
    inputSchema: VoiceMemorizationInputSchema,
    outputSchema: VoiceMemorizationOutputSchema,
  },
  async input => {
    // The prompt returns the text and correctness.
    const {output} = await prompt(input);

    // Generate audio response from the AI's text response.
    const ttsResponse = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Algenib'},
          },
        },
      },
      prompt: output?.aiResponse ?? 'Something went wrong.',
    });
    let audioDataUri;
    if (ttsResponse.media) {
      const audioBuffer = Buffer.from(
        ttsResponse.media.url.substring(ttsResponse.media.url.indexOf(',') + 1),
        'base64'
      );
      audioDataUri = 'data:audio/wav;base64,' + (await toWav(audioBuffer));
    }

    // Combine the prompt output with the generated audio to create the final output.
    return {
      aiResponse: output!.aiResponse,
      isCorrect: output!.isCorrect,
      audioResponse: audioDataUri,
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
