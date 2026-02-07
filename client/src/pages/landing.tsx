import { Link } from "wouter";
import { SEO } from "@/components/seo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, Upload, MessageSquare, Search, BookOpen, Sparkles, ArrowRight, GraduationCap, FileText, Headphones, Video } from "lucide-react";

function FeatureCard({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <Card className="hover-elevate transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground mb-1" data-testid={`text-feature-${title.toLowerCase().replace(/\s/g, '-')}`}>{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StepCard({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center text-center gap-3">
      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
        {number}
      </div>
      <h3 className="font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">{description}</p>
    </div>
  );
}

function FormatBadge({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-md bg-card border border-card-border">
      <Icon className="w-4 h-4 text-primary" />
      <span className="text-sm font-medium text-foreground">{label}</span>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <SEO title="One Search, All Your Academic Knowledge" description="Upload your PDFs, notes, lectures, and research materials. Chat with an AI that understands your entire academic library using Retrieval-Augmented Generation." />
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg text-foreground" data-testid="text-brand">SecondBrain</span>
          </div>
          <Link href="/dashboard">
            <Button data-testid="button-get-started-nav">
              Get Started
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-medium text-primary">RAG-Powered Academic AI</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight leading-tight" data-testid="text-hero-title">
              One Search{" "}
              <span className="text-primary">All Your Academic</span>{" "}
              Knowledge
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Upload your PDFs, notes, lectures, and research materials. Chat with an AI that understands your entire academic library using Retrieval-Augmented Generation.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/dashboard">
                <Button size="lg" data-testid="button-get-started-hero">
                  Start Learning Smarter
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
              <Link href="/upload">
                <Button variant="outline" size="lg" data-testid="button-upload-hero">
                  <Upload className="w-4 h-4 mr-1" />
                  Upload Content
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground" data-testid="text-supported-formats">Supported Formats</h2>
            <p className="mt-3 text-muted-foreground max-w-lg mx-auto">Upload any academic material and let AI process it for you</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <FormatBadge icon={FileText} label="PDFs" />
            <FormatBadge icon={BookOpen} label="Images" />
            <FormatBadge icon={Headphones} label="Audio" />
            <FormatBadge icon={Video} label="Video" />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground" data-testid="text-features-heading">Everything You Need to Study Smarter</h2>
            <p className="mt-3 text-muted-foreground max-w-lg mx-auto">Powered by RAG technology, your second brain understands context and delivers precise answers</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureCard
              icon={Upload}
              title="Multi-format Upload"
              description="Upload PDFs, images, audio recordings, and video lectures. Our system chunks and indexes everything automatically."
            />
            <FeatureCard
              icon={MessageSquare}
              title="Intelligent Chat"
              description="Ask questions about your uploaded materials and receive contextual answers with citations to the source documents."
            />
            <FeatureCard
              icon={Search}
              title="RAG-Powered Search"
              description="Retrieval-Augmented Generation finds the most relevant passages across all your materials for accurate answers."
            />
            <FeatureCard
              icon={GraduationCap}
              title="Academic Focus"
              description="Built specifically for students and researchers. Organize knowledge by threads and track your learning journey."
            />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground" data-testid="text-how-it-works">How It Works</h2>
            <p className="mt-3 text-muted-foreground max-w-lg mx-auto">Three simple steps to supercharge your studying</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <StepCard number={1} title="Upload" description="Upload your academic materials in any supported format" />
            <StepCard number={2} title="Process" description="AI chunks and indexes your content into a knowledge base" />
            <StepCard number={3} title="Chat" description="Ask questions and get answers with citations from your materials" />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-8 sm:p-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">Ready to Build Your Second Brain?</h2>
              <p className="text-muted-foreground mb-6 max-w-lg mx-auto">Join students who are studying smarter with AI-powered knowledge retrieval.</p>
              <Link href="/dashboard">
                <Button size="lg" data-testid="button-get-started-cta">
                  Get Started Free
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <span className="font-semibold text-foreground">SecondBrain</span>
          </div>
          <p className="text-sm text-muted-foreground">Intelligent Academic Knowledge System</p>
        </div>
      </footer>
    </div>
  );
}
