import { buttonVariants } from "@/lib/button-variants";
import {
  Card,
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
  { step: "1", title: "Describe your idea", desc: "Type a topic, story, or concept in plain English." },
  { step: "2", title: "AI does the work", desc: "Script, voiceover, visuals, and captions — all generated automatically." },
  { step: "3", title: "Publish anywhere", desc: "Download or post directly to YouTube and TikTok." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="w-full border-b border-border bg-background">
        <div className="container mx-auto max-w-4xl px-4 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-1.5 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4" />
              Powered by AI
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl md:leading-tight">
              Grow your YouTube & TikTok views
            </h1>
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
              Turn your ideas into AI-generated Shorts — script, voiceover, and
              visuals in one flow. No camera. No editing.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <span
                className={buttonVariants({ size: "lg" }) +
                  " min-h-[44px] w-full cursor-default sm:w-auto"}
              >
                Get Started
              </span>
              <span
                className={buttonVariants({ variant: "outline", size: "lg" }) +
                  " min-h-[44px] w-full cursor-default sm:w-auto"}
              >
                View Pricing
              </span>
            </div>
            <p className="mt-8 text-sm text-muted-foreground">
              No credit card required · Free to try
            </p>
          </div>
        </div>
      </section>

      {/* Example videos */}
      <section className="w-full border-b border-border bg-muted/50 py-12 md:py-16">
        <div className="container mx-auto max-w-4xl px-4">
          <p className="text-center text-sm font-medium text-muted-foreground">
            Examples created by our community
          </p>
          <div className="mt-8 flex gap-6 overflow-x-auto pb-4 md:justify-center md:overflow-visible">
            {EXAMPLE_VIDEOS.map((v) => (
              <div key={v.title} className="flex min-w-[240px] shrink-0 flex-col gap-3 md:min-w-0">
                <div className="relative aspect-[9/16] w-full overflow-hidden rounded-lg bg-muted">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-border bg-background">
                      <Play className="h-6 w-6 fill-foreground text-foreground" />
                    </div>
                  </div>
                  <span className="absolute bottom-2 left-2 rounded bg-foreground/80 px-2 py-0.5 text-xs text-background">
                    {v.tag}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm font-medium text-foreground">{v.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto max-w-4xl px-4">
          <h2 className="text-center text-2xl font-semibold text-foreground md:text-3xl">
            From idea to video in 3 steps
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            No filming. No editing. Just your idea and a click.
          </p>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.step} className="text-center md:text-left">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
                  {s.step}
                </div>
                <h3 className="font-semibold text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="w-full border-t border-border bg-muted/50 py-16 md:py-24">
        <div className="container mx-auto max-w-4xl px-4">
          <h2 className="text-center text-2xl font-semibold text-foreground md:text-3xl">
            Everything you need to go viral
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            From idea to published video in minutes.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <Video className="h-8 w-8 text-foreground" />
                <CardTitle>Text to Video</CardTitle>
                <CardDescription>
                  Describe your idea. AI writes the script and generates the video.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Mic className="h-8 w-8 text-foreground" />
                <CardTitle>AI Voiceover</CardTitle>
                <CardDescription>
                  Natural-sounding narration in multiple voices. No recording needed.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Music className="h-8 w-8 text-foreground" />
                <CardTitle>Subtitles & Music</CardTitle>
                <CardDescription>
                  Beautiful captions and background music for every video.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Share2 className="h-8 w-8 text-foreground" />
                <CardTitle>Auto-Publish</CardTitle>
                <CardDescription>
                  Publish directly to YouTube and TikTok. Schedule or post now.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Platforms */}
      <section className="w-full py-16 md:py-20">
        <div className="container mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
            Built for creators who don&apos;t want to show their face
          </h2>
          <p className="mt-3 text-muted-foreground">
            Create YouTube Shorts and TikTok videos without ever appearing on camera.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-3">
              <Youtube className="h-6 w-6 text-red-600" />
              <span className="font-medium text-foreground">YouTube Shorts</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-3">
              <Smartphone className="h-6 w-6 text-foreground" />
              <span className="font-medium text-foreground">TikTok</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="w-full border-t border-border bg-muted/50 py-16 md:py-24">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mx-auto max-w-xl rounded-xl border border-border bg-background p-8 text-center md:p-12">
            <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
              Ready to create your first video?
            </h2>
            <p className="mt-3 text-muted-foreground">
              Join creators building viral channels. No credit card required.
            </p>
            <span
              className={buttonVariants({ size: "lg" }) +
                " mt-8 inline-flex cursor-default min-h-[44px]"}
            >
              Get Started Free
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
