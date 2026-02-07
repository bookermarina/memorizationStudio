"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/use-profile";
import { suggestVerses, type SuggestVersesOutput } from "@/ai/flows/ai-verse-suggestions";
import { Loader2, Wand2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

export function VerseSuggestions() {
  const { profile } = useProfile();
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestVersesOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSuggestVerses = async () => {
    if (!profile) return;
    setLoading(true);
    setError(null);
    setSuggestions(null);
    try {
      const result = await suggestVerses({
        profile: {
          preferredBibleVersion: profile.bibleVersion,
          memorizedVerses: profile.memorizedVerses.map(v => v.reference),
          notes: profile.aiNotes,
        }
      });
      setSuggestions(result);
    } catch (e) {
      setError("Failed to get suggestions. Please try again.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Button onClick={handleSuggestVerses} disabled={loading || !profile}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Getting Suggestions...
          </>
        ) : (
          <>
            <Wand2 className="mr-2 h-4 w-4" />
            Suggest Verses for Me
          </>
        )}
      </Button>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {suggestions && (
        <Alert>
          <AlertTitle className="font-headline">Here are some ideas:</AlertTitle>
          <AlertDescription>
            <p className="mb-4">{suggestions.reason}</p>
            <ul className="list-disc space-y-2 pl-5">
              {suggestions.suggestedVerses.map((verse) => (
                <li key={verse} className="font-semibold">{verse}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
