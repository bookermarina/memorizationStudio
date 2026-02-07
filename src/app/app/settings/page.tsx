import { SettingsForm } from "@/components/app/SettingsForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
    return (
        <div className="max-w-2xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">User Profile Settings</CardTitle>
                    <CardDescription>
                        Customize your VerseMind experience. Changes are saved automatically.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <SettingsForm />
                </CardContent>
            </Card>
        </div>
    );
}
