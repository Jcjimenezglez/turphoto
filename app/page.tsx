import { buttonVariants } from "@/lib/button-variants";
import {
  Video,
  Mic,
  Youtube,
  Smartphone,
  Zap,
  Music,
  Sparkles,
} from "lucide-react";

const EXAMPLE_VIDEOS = [
  { title: "The Cleopatre Effect" },
  { title: "The saddest story on Everest" },
  { title: "The day Apollo 11 landed on the moon" },
];

const VIDEO_TOPICS = [
  { title: "Life with dinosaurs" },
  { title: "The Story of Julius Caesar" },
  { title: "The story of Cleopatra" },
  { title: "Apollo 11 Moon Landing" },
  { title: "Japanese Ink Style" },
  { title: "Horror Story" },
];

const VIDEO_TYPES = [
  {
    id: "faceless",
    title: "Faceless Stories",
    desc: "Create viral faceless videos with AI-generated visuals and voiceovers. Perfect for YouTube Shorts and TikTok.",
  },
  {
    id: "long",
    title: "Long Form Videos",
    desc: "Generate documentaries and educational content automatically.",
  },
  {
    id: "asmr",
    title: "AI ASMR",
    desc: "Relaxing ASMR content with soothing AI voices.",
  },
];

const FEATURES = [
  {
    icon: Youtube,
    title: "Create Youtube Shorts",
    desc: "Create Youtube Shorts with AI generated content. No need to record anything.",
  },
  {
    icon: Smartphone,
    title: "Create viral Tiktok videos",
    desc: "Create Tiktok videos that go viral. No need to dance or lip sync.",
  },
  {
    icon: Zap,
    title: "Publish on Tiktok & Youtube",
    desc: "Publish your videos directly from the app.",
  },
  {
    icon: Sparkles,
    title: "100% Powered by AI",
    desc: "We use the latest & most powerful models to generate content that is relevant and engaging.",
  },
  {
    icon: Mic,
    title: "AI Generated Voiceovers",
    desc: "We use the latest AI models to generate voiceovers for your videos.",
  },
  {
    icon: Music,
    title: "Background music",
    desc: "Add background music to your videos. We have a library of 1000s of songs.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Hero - StoryShort style */}
      <section className="w-full pt-16 pb-24 md:pt-24 md:pb-32">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-4 py-1.5 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4" />
              Powered by AI
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl md:leading-[1.1]">
              Create viral faceless videos on Auto-Pilot.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
              Create AI Videos in minutes. Our AI creation tool creates viral AI
              videos for you.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <span
                className={
                  buttonVariants({ size: "lg" }) +
                  " min-h-[44px] w-full cursor-default px-8 sm:w-auto"
                }
              >
                Get Started
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Example videos - StoryShort style */}
      <section className="w-full border-y border-border bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="flex gap-8 overflow-x-auto pb-4 md:justify-center">
            {EXAMPLE_VIDEOS.map((v) => (
              <div
                key={v.title}
                className="flex min-w-[200px] shrink-0 flex-col gap-3 md:min-w-0"
              >
                <div className="relative aspect-[9/16] w-full overflow-hidden rounded-lg bg-muted">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-border bg-background">
                      <span className="text-2xl">▶</span>
                    </div>
                  </div>
                </div>
                <p className="text-center text-sm font-medium text-foreground">
                  {v.title}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Trusted by 27,000+ creators
          </p>
        </div>
      </section>

      {/* Create unique faceless videos */}
      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <h2 className="text-2xl font-semibold text-foreground md:text-4xl">
            Create unique faceless videos for every niche
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            From writing script to video generation, Supervideo can generate any
            style of video in seconds.
          </p>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VIDEO_TOPICS.map((t) => (
              <div
                key={t.title}
                className="rounded-lg border border-border bg-muted/30 px-6 py-4"
              >
                <h3 className="font-medium text-foreground">{t.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Telling Stories has never been this easy */}
      <section className="w-full border-t border-border bg-muted/30 py-16 md:py-24">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <h2 className="text-2xl font-semibold text-foreground md:text-4xl">
            Telling Stories has never been this easy
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            From writing script to creating video with voiceover and adding
            captions, Supervideo does it all.
          </p>
          <div className="mt-12 overflow-hidden rounded-lg border border-border bg-background">
            <div className="border-b border-border px-6 py-4">
              <h3 className="font-medium text-foreground">
                The most powerful Text to Video tool
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Generate a script with AI, choose a style, a voice and a
                background and get a video in seconds.
              </p>
            </div>
            <div className="p-6">
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="rounded-md border border-border px-3 py-1.5 text-muted-foreground">
                  Script
                </span>
                <span className="rounded-md border border-border px-3 py-1.5 text-muted-foreground">
                  AI Voiceover
                </span>
                <span className="rounded-md border border-border px-3 py-1.5 text-muted-foreground">
                  Beautiful captions
                </span>
                <span className="rounded-md border border-border px-3 py-1.5 text-muted-foreground">
                  Background music
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Turn prompts into videos at ultra speed */}
      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <h2 className="text-center text-2xl font-semibold text-foreground md:text-4xl">
            Turn prompts into videos at ultra speed
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            What if you could create engaging videos for Tiktok and Youtube on
            autopilot and then publish them daily without lifting a finger?
          </p>
        </div>
      </section>

      {/* Create Any Type of Video */}
      <section className="w-full border-t border-border bg-muted/30 py-16 md:py-24">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <h2 className="text-2xl font-semibold text-foreground md:text-4xl">
            Create Any Type of Video
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            From short-form viral content to long documentaries, Supervideo
            adapts to your creative vision.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {VIDEO_TYPES.map((t) => (
              <div
                key={t.id}
                className="rounded-lg border border-border bg-background p-6"
              >
                <h3 className="font-semibold text-foreground">{t.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{t.desc}</p>
                <span
                  className={
                    buttonVariants({ variant: "link", size: "default" }) +
                    " mt-4 inline-flex cursor-default"
                  }
                >
                  Try it now →
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Creating viral faceless videos has never been so easy */}
      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <h2 className="text-center text-2xl font-semibold text-foreground md:text-4xl">
            Creating viral faceless videos has never been so easy
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50">
                  <f.icon className="h-5 w-5 text-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-12 text-center text-sm text-muted-foreground">
            And much more... Supervideo is constantly evolving. We are adding new
            features every week.
          </p>
        </div>
      </section>

      {/* Say goodbye to boring videos */}
      <section className="w-full border-t border-border bg-muted/30 py-20 md:py-28">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold text-foreground md:text-4xl">
              Say goodbye to boring videos 👋
            </h2>
            <p className="mt-4 text-muted-foreground">
              Get started with Supervideo today and start creating engaging
              videos for Tiktok and Youtube on autopilot.
            </p>
            <span
              className={
                buttonVariants({ size: "lg" }) +
                " mt-8 inline-flex min-h-[44px] cursor-default px-8"
              }
            >
              Get Started
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
