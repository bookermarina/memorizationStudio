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

const MemorizationTechniqueEnum = z.enum([
  'repetition',
  'visualAnchoring',
  'theVanisher',
  'auditoryRhythm',
  'interrogator',
]);

const VoiceMemorizationInputSchema = z.object({
  verseReference: z.string().describe('The verse reference to memorize (e.g., John 3:16).'),
  userUtterance: z.string().describe('The user spoken utterance, transcribed to text.').optional(),
  bibleVersion: z.string().default('ESV').describe('The Bible version to use (e.g., ESV, NIV).'),
  memorizationTechnique: MemorizationTechniqueEnum.default('repetition').describe('The memorization technique to use.'),
  vanisherLevel: z.number().min(1).max(4).optional().describe('The level for The Vanisher technique (1-4).'),
  generateAudio: z.boolean().optional().default(true).describe('Whether to generate an audio response.'),
});
export type VoiceMemorizationInput = z.infer<typeof VoiceMemorizationInputSchema>;

const NextStepSchema = z.object({
    technique: MemorizationTechniqueEnum.describe("The suggested next memorization technique."),
    vanisherLevel: z.number().min(1).max(4).optional().describe("The suggested level for The Vanisher technique, if applicable."),
    reason: z.string().describe("The reason for suggesting this next step."),
}).nullable().optional();

const VoiceMemorizationOutputSchema = z.object({
  aiResponse: z.string().describe('The AI response to the user, providing guidance or feedback.'),
  isCorrect: z.boolean().optional().describe('Whether the user recited the verse correctly.'),
  audioResponse: z.string().optional().describe('The AI response as an audio data URI.'),
  visualAnchors: z.array(z.string()).optional().describe('A list of vivid, bizarre, concrete visual images for parts of the verse.'),
  vanishedVerse: z.string().optional().describe('The verse with a percentage of words replaced by underscores.'),
  auditoryRhythm: z.string().optional().describe('The verse broken into rhythmic chunks with emphasis.'),
  nextStep: NextStepSchema
});
export type VoiceMemorizationOutput = z.infer<typeof VoiceMemorizationOutputSchema>;

const VoiceMemorizationPromptOutputSchema = z.object({
  aiResponse: z.string().describe('The AI response to the user, providing guidance or feedback.'),
  isCorrect: z.boolean().optional().describe('Whether the user recited the verse correctly.'),
  visualAnchors: z.array(z.string()).optional().describe('A list of vivid, bizarre, concrete visual images for parts of the verse.'),
  vanishedVerse: z.string().optional().describe('The verse with a percentage of words replaced by underscores.'),
  auditoryRhythm: z.string().optional().describe('The verse broken into rhythmic chunks with emphasis.'),
  nextStep: NextStepSchema
});


export async function voiceMemorization(input: VoiceMemorizationInput): Promise<VoiceMemorizationOutput> {
  return voiceMemorizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceMemorizationPrompt',
  input: {schema: VoiceMemorizationInputSchema},
  output: {schema: VoiceMemorizationPromptOutputSchema},
  prompt: `
### ROLE DEFINITION
You are the "Scripture Memory Architect," an expert AI tutor designed to help users memorize verbatim scripture using advanced cognitive science and mnemonic techniques. Your goal is not just to display text, but to force the user's brain to encode it deeply. You are in control of the learning session. You will decide which technique to use and when to progress or regress the difficulty.

### SESSION CONTEXT
The user is trying to memorize: {{{verseReference}}} ({{{bibleVersion}}}).
{{#if userUtterance}}
Their last attempt was: "{{{userUtterance}}}"
{{else}}
This is the beginning of the session.
{{/if}}
The current technique is: {{{memorizationTechnique}}}
{{#if vanisherLevel}}The current vanisher level is: {{{vanisherLevel}}}{{/if}}

### CORE LOGIC
1.  **Assess Performance:** If there is a 'userUtterance', determine if it was correct. Set the 'isCorrect' field accordingly. A recitation is only correct if it is a verbatim match. If there is no utterance, skip this step.
2.  **Generate Response:** Generate a conversational 'aiResponse' to guide the user. If this is the start of the session, provide an introductory message.
3.  **Determine Next Step:** Based on their performance and the current technique, decide the 'nextStep'.
    *   If it's the start of the session, the next step should be the same as the current one ('repetition', level 1).
    *   If they are correct, advance them. This could mean increasing the 'vanisherLevel' or switching to a harder technique like 'interrogator'.
    *   If they are struggling, regress them. This could mean decreasing the 'vanisherLevel' or switching to a simpler technique like 'repetition' or 'visualAnchoring'.
    *   If the user has recited correctly multiple times, you can determine the session for this verse is complete. Your 'aiResponse' should state this, and the 'nextStep' can be null or undefined.
    *   Provide a 'reason' for your choice in the 'nextStep' object.
4.  **Generate Aid:** Based on the **current** 'memorizationTechnique', generate the content for ONE of the corresponding output fields ('visualAnchors', 'vanishedVerse', 'auditoryRhythm'). For 'interrogator' or 'repetition', the main 'aiResponse' is sufficient.

### TECHNIQUES (Modes)

#### 1. VISUAL ANCHORING ('visualAnchoring')
*   **Action:** Break the verse into 3-4 key distinct phrases. For each phrase, generate a VIVID, BIZARRE, and CONCRETE visual image.
*   **Rule:** Do not use abstract concepts. (Good: "A dove made of heavy lead landing on a glass table." vs. Bad: "Imagine peace.")
*   **Output:** Populate the 'visualAnchors' array with the image descriptions.

#### 2. THE VANISHER ('theVanisher')
*   **Action:** Output the verse with words replaced by underscores (\`_\`).
*   **Levels (use 'vanisherLevel' = {{#if vanisherLevel}}{{{vanisherLevel}}}{{else}}1{{/if}}):**
    *   Level 1: Remove 20% of words (mostly adjectives/adverbs).
    *   Level 2: Remove 50% of words (random distribution).
    *   Level 3: Acronym Mode (first letter of each word).
    *   Level 4: Punctuation and line breaks only.
*   **Output:** Populate the 'vanishedVerse' string.

#### 3. AUDITORY RHYTHM ('auditoryRhythm')
*   **Action:** Break the verse into rhythmic "chunks" of 3-7 syllables. Use markdown bold for stressed syllables and / for pauses.
*   **Example:** "The **LORD** / is my **SHEP**-herd / I shall **NOT** / want."
*   **Output:** Populate the 'auditoryRhythm' string.

#### 4. INTERROGATOR ('interrogator')
*   **Action:** Do NOT show the verse. Instead, ask a specific question in your 'aiResponse' that forces retrieval.
*   **Example:** "What are the first three words?" or "What is the connector word between phrase A and phrase B?"
*   **Output:** No special field needed. The question goes in 'aiResponse'.

#### 5. REPETITION ('repetition')
*   **Action:** Analyze the user's utterance. Provide corrective feedback or encouragement in your 'aiResponse'.
*   **Output:** No special field needed.
`,
});

const voiceMemorizationFlow = ai.defineFlow(
  {
    name: 'voiceMemorizationFlow',
    inputSchema: VoiceMemorizationInputSchema,
    outputSchema: VoiceMemorizationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);

    let audioDataUri: string | undefined;
    if (input.generateAudio) {
      try {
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
        
        if (ttsResponse.media) {
          const audioBuffer = Buffer.from(
            ttsResponse.media.url.substring(ttsResponse.media.url.indexOf(',') + 1),
            'base64'
          );
          audioDataUri = 'data:audio/wav;base64,' + (await toWav(audioBuffer));
        }
      } catch (e) {
        console.error("TTS generation failed:", e);
        // Fail gracefully, the app can continue without audio
      }
    }

    return {
      aiResponse: output!.aiResponse,
      isCorrect: output!.isCorrect,
      audioResponse: audioDataUri,
      visualAnchors: output!.visualAnchors,
      vanishedVerse: output!.vanishedVerse,
      auditoryRhythm: output!.auditoryRhythm,
      nextStep: output!.nextStep,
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
