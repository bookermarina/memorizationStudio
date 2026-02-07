"use client";

import { useState, useEffect, useRef, useCallback } from 'react';

type VoiceRecognitionState = 'idle' | 'listening' | 'processing' | 'speaking';

export function useVoiceRecognition() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [state, setState] = useState<VoiceRecognitionState>('idle');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsAvailable(false);
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    setIsAvailable(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setState('listening');
      setTranscript('');
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      setTranscript(finalTranscript);
    };

    recognition.onend = () => {
      // When recognition ends for any reason, transition from 'listening' to 'processing'.
      // This is the single source of truth for this state transition.
      setState((currentState) => {
        if (currentState === 'listening') {
          return 'processing';
        }
        return currentState;
      });
    };

    recognition.onerror = (event) => {
      setError(event.error);
      setState('idle');
    };
    
    recognitionRef.current = recognition;

    return () => {
      recognitionRef.current?.abort();
    };
  }, []); // <-- This effect should only run once.

  const startListening = useCallback(() => {
    // We check the state here to prevent starting a session that's already active.
    if (recognitionRef.current && state === 'idle') {
      try {
        recognitionRef.current.start();
      } catch(e) {
        console.error("Recognition could not be started: ", e);
      }
    }
  }, [state]);

  const stopListening = useCallback(() => {
    // We only need to call stop(). The 'onend' handler will manage the state change.
    if (recognitionRef.current && state === 'listening') {
      recognitionRef.current.stop();
    }
  }, [state]);

  const speak = useCallback(async (audioDataUri: string) => {
    if (audioRef.current) {
        audioRef.current.pause();
    }
    const audio = new Audio(audioDataUri);
    audioRef.current = audio;
    setState('speaking');
    audio.play();
    return new Promise((resolve) => {
        audio.onended = () => {
            setState('idle');
            resolve(true);
        };
        audio.onerror = () => {
            setState('idle');
            setError("Could not play audio response.");
            resolve(false);
        }
    });
  }, []);

  const reset = useCallback(() => {
    setTranscript('');
    setState('idle');
  }, []);

  return { isAvailable, state, transcript, error, startListening, stopListening, speak, reset };
}
