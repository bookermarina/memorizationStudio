"use client";

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { voiceMemorization } from '@/ai/flows/voice-memorization';
import { useProfile } from '@/hooks/use-profile';
import { useVoiceRecognition } from '@/hooks/use-voice-recognition';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { VoiceControl } from './VoiceControl';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Loader2, Send } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';

const formSchema = z.object({
  verseReference: z.string().min(3, "Please enter a valid verse reference (e.g., John 3:16)"),
});

export function MemorizationSession() {
  const [session, setSession] = useState<{ reference: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  
  const { profile } = useProfile();
  const { isAvailable, state: voiceState, transcript, startListening, stopListening, speak, reset: resetVoice } = useVoiceRecognition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { verseReference: "" },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setSession({ reference: values.verseReference });
    setAiResponse(null);
    setIsCorrect(null);
    resetVoice();
  }

  const handleUserRecitation = useCallback(async () => {
    if (!session || !profile || !transcript) return;
    setIsLoading(true);
    
    try {
      const result = await voiceMemorization({
        verseReference: session.reference,
        userUtterance: transcript,
        bibleVersion: profile.bibleVersion,
      });

      setAiResponse(result.aiResponse);
      setIsCorrect(result.isCorrect ?? null);

      if (result.audioResponse) {
        await speak(result.audioResponse);
      }
    } catch (error) {
      console.error("Error during voice memorization flow:", error);
      setAiResponse("I'm sorry, I encountered an error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [session, profile, transcript, speak, setIsLoading, setAiResponse, setIsCorrect]);

  // Automatically send transcript when listening stops
  useEffect(() => {
    if (voiceState === 'processing' && transcript) {
      handleUserRecitation();
    }
  }, [voiceState, transcript, handleUserRecitation]);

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
              <Button type="submit">
                <Send className="mr-2 h-4 w-4" /> Start Session
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    );
  }

  return (
    <div className="grid md:grid-cols-3 gap-8 items-start">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="font-headline text-3xl">{session.reference}</CardTitle>
                <CardDescription>Recite the verse below.</CardDescription>
              </div>
              <Button variant="outline" onClick={endSession}>End Session</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert>
              <AlertTitle className="font-headline">AI Assistant</AlertTitle>
              <AlertDescription>
                {isLoading && voiceState !== 'listening' ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Thinking...
                  </div>
                ) : (
                  aiResponse || "I'm ready when you are. Press the microphone to begin."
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

            {isCorrect !== null && (
              <Badge variant={isCorrect ? "default" : "destructive"} className="bg-green-500 text-white">
                {isCorrect ? "Correct!" : "Needs Review"}
              </Badge>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="md:col-span-1">
        <Card className="sticky top-20">
          <CardHeader className="items-center text-center">
            <CardTitle className="font-headline">Voice Control</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <VoiceControl 
              state={isLoading && voiceState !== 'listening' ? 'processing' : voiceState} 
              startListening={startListening} 
              stopListening={stopListening}
              disabled={isLoading && voiceState !== 'listening'}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
