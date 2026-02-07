"use client";

import { useEffect, useState } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { ProfileContext } from '@/lib/context/ProfileContext';
import type { Profile } from '@/lib/types';

const defaultProfile: Profile = {
  name: "New User",
  bibleVersion: "ESV",
  memorizedVerses: [],
  aiNotes: "User has just started. Be extra encouraging!",
};

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useLocalStorage<Profile | null>("versemind-profile", defaultProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  return (
    <ProfileContext.Provider value={{ profile, setProfile, loading }}>
      {children}
    </ProfileContext.Provider>
  );
}
