"use client";

import { useProfile } from "@/hooks/use-profile";
import { Skeleton } from "@/components/ui/skeleton";

export function WelcomeBanner() {
  const { profile, loading } = useProfile();

  if (loading || !profile) {
    return <Skeleton className="h-12 w-1/2" />;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold tracking-tight font-headline">Welcome back, {profile.name}!</h2>
      <p className="text-muted-foreground">Ready to hide God's word in your heart today?</p>
    </div>
  );
}
