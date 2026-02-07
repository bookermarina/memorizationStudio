"use client";

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { voiceMemorization, type VoiceMemorizationOutput } from '@/ai/flows/voice-memorization';
import { useProfile } from '@/hooks/use-profile';
import { useVoiceRecognition } from '@/hooks/use-voice-recognition';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { VoiceControl } from './VoiceControl';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, Send } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';

const formSchema = z.object({
  verseReference: z.string().min(3, "Please enter a valid verse reference (e.g., John 3:16)"),
});

type MemorizationTechnique = 'repetition' | 'visualAnchoring' | 'theVanisher' | 'auditoryRhythm' | 'interrogator';

export function MemorizationSession() {
  const [session, setSession] = useState<{ reference: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<VoiceMemorizationOutput | null>(null);
  const [technique, setTechnique] = useState<MemorizationTechnique>('repetition');
  const [vanisherLevel, setVanisherLevel] = useState(1);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  
  const { profile } = useProfile();
  const { isAvailable, state: voiceState, transcript, startListening, stopListening, speak, reset: resetVoice } = useVoiceRecognition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { verseReference: "" },
  });

  const runAiCycle = useCallback(async (utterance?: string) => {
    if (!session || !profile) return;
    setIsLoading(true);

    try {
      const result = await voiceMemorization({
        verseReference: session.reference,
        userUtterance: utterance,
        bibleVersion: profile.bibleVersion,
        memorizationTechnique: technique,
        vanisherLevel: technique === 'theVanisher' ? vanisherLevel : undefined,
        generateAudio: isVoiceEnabled,
      });

      setAiResponse(result);

      if (result.nextStep) {
        setTechnique(result.nextStep.technique);
        setVanisherLevel(result.nextStep.vanisherLevel || 1);
      }

      if (result.audioResponse) {
        await speak(result.audioResponse);
      }
    } catch (error) {
      console.error("Error during AI cycle:", error);
      setAiResponse({ aiResponse: "I'm sorry, I encountered an error. Please try again." });
    } finally {
      setIsLoading(false);
    }
  }, [session, profile, speak, technique, vanisherLevel, isVoiceEnabled]);
  
  const handleUserRecitation = useCallback(() => {
    if (voiceState === 'processing' && transcript) {
      runAiCycle(transcript);
    }
  }, [voiceState, transcript, runAiCycle]);

  useEffect(() => {
    handleUserRecitation();
  }, [voiceState, transcript, handleUserRecitation]);


  useEffect(() => {
    // When a new session starts, and there's no AI response yet, kick things off.
    if (session && !aiResponse && !isLoading) {
      runAiCycle();
    }
  }, [session, aiResponse, isLoading, runAiCycle]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    setTechnique('repetition');
    setVanisherLevel(1);
    setAiResponse(null);
    resetVoice();
    setSession({ reference: values.verseReference });
  }

  const endSession = () => {
    setSession(null);
    form.reset();
  }

  if (!isAvailable) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Voice Recognition Not Available</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Speech recognition is not supported in your browser. Please use a recent version of Chrome or another supported browser.</p>
        </CardContent>
      </Card>
    );
  }

  if (!session) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Start a New Session</CardTitle>
          <CardDescription>Enter a Bible verse or chapter to begin memorizing.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="verseReference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Verse Reference</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Philippians 4:13" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={!profile}>
                <Send className="mr-2 h-4 w-4" /> Start Session
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="font-headline text-3xl">{session.reference}</CardTitle>
              <CardDescription>Recite the verse using the tools below.</CardDescription>
            </div>
            <Button variant="outline" onClick={endSession}>End Session</Button>
          </div>
        </CardHeader>
      </Card>

      <Card>
          <CardHeader>
              <CardTitle className="font-headline">Memorization Aid</CardTitle>
              <CardDescription>
                  {`Using: ${technique.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}${technique === 'theVanisher' ? ` (Level ${vanisherLevel})` : ''}`}
              </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[100px]">
              {isLoading && !aiResponse && <Loader2 className="animate-spin" />}
              
              {aiResponse?.visualAnchors && (
                  <ul className="list-disc pl-5 space-y-2">
                      {aiResponse.visualAnchors.map((anchor, i) => <li key={i}>{anchor}</li>)}
                  </ul>
              )}

              {aiResponse?.vanishedVerse && (
                  <p className="font-mono text-xl tracking-wider">{aiResponse.vanishedVerse}</p>
              )}

              {aiResponse?.auditoryRhythm && (
                  <p className="text-lg" dangerouslySetInnerHTML={{ __html: aiResponse.auditoryRhythm.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              )}

              {!aiResponse?.visualAnchors && !aiResponse?.vanishedVerse && !aiResponse?.auditoryRhythm && !isLoading && (
                  <p className="text-muted-foreground">The visual aid for your selected technique will appear here once you start.</p>
              )}
          </CardContent>
      </Card>

      <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="font-headline">AI Assistant</CardTitle>
              <div className="flex items-center space-x-2">
                  <Label htmlFor="voice-enabled">Voice Response</Label>
                  <Switch
                      id="voice-enabled"
                      checked={isVoiceEnabled}
                      onCheckedChange={setIsVoiceEnabled}
                  />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert>
              <AlertDescription>
                {isLoading && voiceState !== 'listening' ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Thinking...
                  </div>
                ) : (
                  aiResponse?.aiResponse || "I'm ready when you are. Press the microphone to begin."
                )}
              </AlertDescription>
            </Alert>
            
            {transcript && (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Your Recitation:</h3>
                  <p className="italic">"{transcript}"</p>
                </div>
              </>
            )}

            {aiResponse?.isCorrect !== null && typeof aiResponse?.isCorrect !== 'undefined' && (
              <Badge variant={aiResponse.isCorrect ? "default" : "destructive"} className={aiResponse.isCorrect ? "bg-green-500 text-white" : ""}>
                {aiResponse.isCorrect ? "Correct!" : "Needs Review"}
              </Badge>
            )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="items-center text-center">
          <CardTitle className="font-headline">Voice Control</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center">
          <VoiceControl 
            state={isLoading && voiceState !== 'listening' ? 'processing' : voiceState} 
            startListening={startListening} 
            stopListening={stopListening}
            disabled={(isLoading && voiceState !== 'listening') || !aiResponse?.nextStep}
          />
        </CardContent>
        {aiResponse && !aiResponse.nextStep && (
          <CardFooter className="flex-col gap-2 text-center">
             <p className="text-sm font-medium text-green-600">You've mastered this verse!</p>
             <Button onClick={endSession}>Memorize Another</Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
