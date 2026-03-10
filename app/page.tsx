import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Video,
  Mic,
  Music,
  Share2,
  Sparkles,
  Play,
  Youtube,
  Smartphone,
} from "lucide-react";

const EXAMPLE_VIDEOS = [
  { title: "The day Apollo 11 landed on the moon", tag: "Space" },
  { title: "The saddest story on Everest", tag: "Adventure" },
  { title: "Life with dinosaurs", tag: "History" },
];

const STEPS = [
  {
    step: "1",
    title: "Describe your idea",
    desc: "Type a topic, story, or concept in plain English.",
  },
  {
    step: "2",
    title: "AI does the work",
    desc: "Script, voiceover, visuals, and captions — all generated automatically.",
  },
  {
    step: "3",
    title: "Publish anywhere",
    desc: "Download or post directly to YouTube and TikTok.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative px-4 py-16 md:py-24 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border bg-background/80 px-3 py-1 text-sm text-muted-foreground backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Powered by AI
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl md:leading-tight">
              Create viral faceless videos on autopilot
            </h1>
            <p className="mt-5 text-lg text-muted-foreground sm:text-xl">
              Turn your ideas into AI-generated Shorts — script, voiceover, and
              visuals in one flow. No camera. No editing.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link
                href="/sign-up"
                className={buttonVariants({
                  size: "lg",
                }) +
                  " min-h-[44px] w-full inline-flex items-center justify-center sm:w-auto"}
              >
                Get Started
              </Link>
              <Link
                href="/pricing"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                }) +
                  " min-h-[44px] w-full inline-flex items-center justify-center sm:w-auto"}
              >
                View Pricing
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              No credit card required · Free to try
            </p>
          </div>
        </div>
      </section>

      {/* Example videos - mobile scroll */}
      <section className="border-b bg-muted/30 py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <p className="text-center text-sm font-medium text-muted-foreground">
            Examples created by our community
          </p>
          <div className="mt-6 flex gap-4 overflow-x-auto pb-2 md:justify-center md:overflow-visible">
            {EXAMPLE_VIDEOS.map((v) => (
              <div
                key={v.title}
                className="flex min-w-[260px] flex-shrink-0 flex-col gap-2 md:min-w-0"
              >
                <div className="group relative aspect-[9/16] overflow-hidden rounded-xl bg-muted">
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-background/80 bg-background/60 backdrop-blur-sm transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Play className="h-6 w-6 fill-current" />
                    </div>
                  </div>
                  <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
                    {v.tag}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm font-medium">{v.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container px-4 py-12 md:py-20 md:px-6">
        <h2 className="text-center text-2xl font-semibold md:text-3xl">
          From idea to video in 3 steps
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
          No filming. No editing. Just your idea and a click.
        </p>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.step} className="relative text-center md:text-left">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                {s.step}
              </div>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/30 py-12 md:py-20">
        <div className="container px-4 md:px-6">
          <h2 className="text-center text-2xl font-semibold md:text-3xl">
            Everything you need to go viral
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">
            From idea to published video in minutes.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-0 bg-background/80 shadow-sm">
              <CardHeader>
                <Video className="h-8 w-8 text-primary" />
                <CardTitle className="text-base">Text to Video</CardTitle>
                <CardDescription>
                  Describe your idea. AI writes the script and generates the
                  video.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-0 bg-background/80 shadow-sm">
              <CardHeader>
                <Mic className="h-8 w-8 text-primary" />
                <CardTitle className="text-base">AI Voiceover</CardTitle>
                <CardDescription>
                  Natural-sounding narration in multiple voices. No recording
                  needed.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-0 bg-background/80 shadow-sm">
              <CardHeader>
                <Music className="h-8 w-8 text-primary" />
                <CardTitle className="text-base">Subtitles & Music</CardTitle>
                <CardDescription>
                  Beautiful captions and background music for every video.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-0 bg-background/80 shadow-sm">
              <CardHeader>
                <Share2 className="h-8 w-8 text-primary" />
                <CardTitle className="text-base">Auto-Publish</CardTitle>
                <CardDescription>
                  Publish directly to YouTube and TikTok. Schedule or post now.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Platforms */}
      <section className="container px-4 py-12 md:py-16 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold md:text-3xl">
            Built for creators who don&apos;t want to show their face
          </h2>
          <p className="mt-3 text-muted-foreground">
            Create YouTube Shorts and TikTok videos without ever appearing on
            camera.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
            <div className="flex items-center gap-2 rounded-lg border bg-background px-4 py-3">
              <Youtube className="h-6 w-6 text-red-600" />
              <span className="font-medium">YouTube Shorts</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border bg-background px-4 py-3">
              <Smartphone className="h-6 w-6" />
              <span className="font-medium">TikTok</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-muted/30 py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <div className="mx-auto max-w-2xl rounded-2xl border bg-background p-8 text-center shadow-sm md:p-12">
            <h2 className="text-2xl font-semibold md:text-3xl">
              Ready to create your first video?
            </h2>
            <p className="mt-3 text-muted-foreground">
              Join creators building viral channels. No credit card required.
            </p>
            <Link
              href="/sign-up"
              className={buttonVariants({ size: "lg" }) +
                " mt-6 inline-flex min-h-[44px] items-center justify-center"}
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
