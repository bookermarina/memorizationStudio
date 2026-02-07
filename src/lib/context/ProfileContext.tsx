"use client";

import { createContext, type Dispatch, type SetStateAction } from 'react';
import type { Profile } from '@/lib/types';

export interface ProfileContextType {
  profile: Profile | null;
  setProfile: Dispatch<SetStateAction<Profile | null>>;
  loading: boolean;
}

export const ProfileContext = createContext<ProfileContextType | undefined>(undefined);
