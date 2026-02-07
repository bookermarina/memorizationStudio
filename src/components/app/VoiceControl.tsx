"use client";

import { Mic, Loader2, StopCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface VoiceControlProps {
  state: 'idle' | 'listening' | 'processing' | 'speaking';
  startListening: () => void;
  stopListening: () => void;
  disabled?: boolean;
}

export function VoiceControl({ state, startListening, stopListening, disabled = false }: VoiceControlProps) {
  const isListening = state === 'listening';

  const handleClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const Icon = isListening ? StopCircle : Mic;
  const buttonText = isListening ? "Stop Listening" : "Start Listening";

  return (
    <div className="flex flex-col items-center gap-4">
      <Button
        size="icon"
        className={cn(
          "rounded-full h-20 w-20 transition-all duration-300 shadow-lg",
          isListening && "bg-red-500 hover:bg-red-600 scale-110",
          state === 'processing' && "bg-yellow-500",
          disabled && "bg-muted text-muted-foreground"
        )}
        onClick={handleClick}
        disabled={disabled || state === 'processing' || state === 'speaking'}
        aria-label={buttonText}
      >
        {state === 'processing' ? (
          <Loader2 className="h-10 w-10 animate-spin" />
        ) : (
          <Icon className="h-10 w-10" />
        )}
      </Button>
      <p className="text-sm text-muted-foreground capitalize">
        {disabled ? "Waiting..." : state}
      </p>
    </div>
  );
}
