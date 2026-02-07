export interface MemorizedVerse {
  reference: string;
  text: string;
  proficiency: number; // 0-100
  lastReviewed: string; // ISO Date string
}

export interface Profile {
  name: string;
  bibleVersion: string;
  memorizedVerses: MemorizedVerse[];
  aiNotes: string;
}
