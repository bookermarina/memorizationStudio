import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { VerseSuggestions } from "@/components/app/VerseSuggestions";
import { WelcomeBanner } from "@/components/app/WelcomeBanner";

export default function DashboardPage() {
  return (
    <div className="grid gap-6">
      <WelcomeBanner />
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Verse Suggestions</CardTitle>
          <CardDescription>
            Let our AI help you find your next memory verse based on your progress.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <VerseSuggestions />
        </CardContent>
      </Card>
    </div>
  );
}
