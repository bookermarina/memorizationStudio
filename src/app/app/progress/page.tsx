"use client";

import { useProfile } from "@/hooks/use-profile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { format, parseISO } from 'date-fns';
import { Skeleton } from "@/components/ui/skeleton";
import { BrainCircuit } from "lucide-react";

export default function ProgressPage() {
    const { profile, loading } = useProfile();

    if (loading) {
        return <Skeleton className="w-full h-64" />;
    }

    if (!profile || profile.memorizedVerses.length === 0) {
        return (
             <div className="text-center py-16">
                <BrainCircuit className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold font-headline">No Progress Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Start a memorization session to see your progress here.
                </p>
            </div>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Memorization Progress</CardTitle>
                <CardDescription>A record of all the verses you have worked on.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[200px]">Verse</TableHead>
                            <TableHead>Proficiency</TableHead>
                            <TableHead className="text-right">Last Reviewed</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {profile.memorizedVerses.map((verse) => (
                            <TableRow key={verse.reference}>
                                <TableCell className="font-medium">{verse.reference}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <Progress value={verse.proficiency} className="w-[60%]" />
                                        <span className="text-sm text-muted-foreground">{verse.proficiency}%</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">{format(parseISO(verse.lastReviewed), 'PP')}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
