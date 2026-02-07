import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, BrainCircuit, Mic, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline text-foreground">VerseMind</h1>
        </div>
        <Button asChild>
          <Link href="/app">Enter App</Link>
        </Button>
      </header>
      <main className="flex-1">
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center py-20 md:py-32">
          <div className="bg-primary/10 rounded-full px-4 py-1.5 text-sm font-semibold text-primary mb-4 animate-fade-in-up">
            Memorize Scripture with the Power of AI
          </div>
          <h2 className="text-4xl md:text-6xl font-headline font-bold text-foreground tracking-tighter mb-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Transform Your Scripture Memory
          </h2>
          <p className="max-w-2xl text-lg md:text-xl text-muted-foreground mb-10 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            VerseMind is an intelligent, voice-powered tool that adapts to your learning style, making memorization effective, engaging, and personal.
          </p>
          <div className="animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <Button asChild size="lg">
              <Link href="/app">Start Memorizing Now</Link>
            </Button>
          </div>
        </section>

        <section className="bg-card/50 py-20 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h3 className="text-3xl font-headline font-bold text-foreground">Features for Deep Memorization</h3>
              <p className="max-w-xl mx-auto text-muted-foreground mt-2">
                Everything you need to hide God's word in your heart.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="text-center">
                <CardContent className="p-8">
                  <div className="p-4 bg-primary/10 rounded-full inline-block mb-4">
                    <BrainCircuit className="h-8 w-8 text-primary" />
                  </div>
                  <h4 className="text-xl font-headline font-semibold mb-2">AI-Powered Learning</h4>
                  <p className="text-muted-foreground">
                    Our AI adapts to your progress, suggesting personalized techniques like spaced repetition to ensure you master every verse.
                  </p>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="p-8">
                  <div className="p-4 bg-accent/10 rounded-full inline-block mb-4">
                    <Mic className="h-8 w-8 text-accent" />
                  </div>
                  <h4 className="text-xl font-headline font-semibold mb-2">Hands-Free Voice Interaction</h4>
                  <p className="text-muted-foreground">
                    Recite verses aloud and receive instant, voice-based feedback. Perfect for memorizing on the go.
                  </p>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="p-8">
                  <div className="p-4 bg-primary/10 rounded-full inline-block mb-4">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <h4 className="text-xl font-headline font-semibold mb-2">Encouraging Support</h4>
                  <p className="text-muted-foreground">
                    Receive positive reinforcement and gentle guidance. Our AI is designed to be your supportive study partner.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <footer className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} VerseMind. All rights reserved.</p>
      </footer>
    </div>
  );
}