"use client";

import { useProfile } from "@/hooks/use-profile";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm, zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const BIBLE_VERSIONS = ["ESV", "NIV", "KJV", "NLT", "NASB"];

const settingsSchema = z.object({
  name: z.string().min(1, "Name cannot be empty."),
  bibleVersion: z.enum(BIBLE_VERSIONS as [string, ...string[]]),
});

export function SettingsForm() {
  const { profile, setProfile, loading } = useProfile();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
        name: "",
        bibleVersion: "ESV",
    }
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name,
        bibleVersion: profile.bibleVersion,
      });
    }
  }, [profile, form]);

  const onSubmit = (values: z.infer<typeof settingsSchema>) => {
    if (profile && setProfile) {
      setProfile({
        ...profile,
        name: values.name,
        bibleVersion: values.bibleVersion,
      });
       toast({
        title: "Settings Saved",
        description: "Your profile has been updated.",
      });
    }
  };
  
  // Use form's watch to auto-save on change
  const watchedValues = form.watch();
  useEffect(() => {
    const subscription = form.watch(() => form.handleSubmit(onSubmit)());
    return () => subscription.unsubscribe();
  }, [form, onSubmit]);


  if (loading || !profile) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-1/4" />
      </div>
    );
  }

  return (
    <Form {...form}>
        <form className="space-y-6">
            <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Display Name</FormLabel>
                <FormControl>
                    <Input placeholder="Your Name" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="bibleVersion"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Preferred Bible Version</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a Bible version" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {BIBLE_VERSIONS.map(version => (
                            <SelectItem key={version} value={version}>{version}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
        </form>
    </Form>
  );
}
