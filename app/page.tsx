import { buttonVariants } from "@/lib/button-variants";
import {
  Video,
  Mic,
  Sparkles,
  Youtube,
  Smartphone,
  Zap,
  Globe,
} from "lucide-react";

const CATEGORIES = [
  { id: "shorts", label: "YouTube Shorts" },
  { id: "tiktok", label: "TikTok" },
  { id: "faceless", label: "Faceless" },
  { id: "storytelling", label: "Storytelling" },
  { id: "educational", label: "Educational" },
];

const TEMPLATES = [
  { name: "History", icon: "📜" },
  { name: "Science", icon: "🔬" },
  { name: "True Crime", icon: "🕵️" },
  { name: "Space", icon: "🚀" },
  { name: "Adventure", icon: "🏔️" },
  { name: "Mystery", icon: "🔮" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Hero - Vercel style */}
      <section className="w-full pt-16 pb-24 md:pt-24 md:pb-32">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <a
              href="#"
              className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <Sparkles className="h-4 w-4" />
              AI-Powered Video
            </a>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl md:leading-[1.1]">
              Grow your YouTube & TikTok views
            </h1>
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
              Supervideo provides the AI tools to turn your ideas into viral
              Shorts—script, voiceover, and visuals in one flow. No camera. No
              editing.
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
              <span
                className={
                  buttonVariants({ variant: "outline", size: "lg" }) +
                  " min-h-[44px] w-full cursor-default px-8 sm:w-auto"
                }
              >
                View Pricing
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Social proof bar */}
      <section className="w-full border-y border-border bg-muted/30 py-6">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 text-center text-sm text-muted-foreground">
            <span>Creators go from idea to video in minutes</span>
            <span>95% faster than manual editing</span>
            <span>Zero filming required</span>
          </div>
        </div>
      </section>

      {/* Category tabs - Vercel style horizontal scroll */}
      <section className="w-full py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="flex gap-2 overflow-x-auto pb-4 md:justify-center md:overflow-visible">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={
                  c.id === "shorts"
                    ? "shrink-0 rounded-full border border-foreground bg-foreground px-4 py-2 text-sm font-medium text-background"
                    : "shrink-0 rounded-full border border-border bg-transparent px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                }
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="mt-12 max-w-2xl">
            <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
              Built for YouTube Shorts
            </h2>
            <p className="mt-4 text-muted-foreground">
              Get started with pre-built templates. Describe your topic in plain
              English and AI generates the script, voiceover, visuals, and
              captions—optimized for vertical short-form content.
            </p>
            <span
              className={
                buttonVariants({ variant: "link", size: "default" }) +
                " mt-4 inline-flex cursor-default"
              }
            >
              Create a Short →
            </span>
          </div>
        </div>
      </section>

      {/* Your videos, delivered */}
      <section className="w-full border-t border-border bg-muted/30 py-20 md:py-28">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
              Your videos, delivered.
            </h2>
            <p className="mt-4 text-muted-foreground">
              AI scripts, voiceover, and visuals included—so you can focus on
              your ideas.
            </p>
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-3">
              <Video className="h-6 w-6 text-foreground" />
              <span className="font-medium text-foreground">Text-to-Video</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-3">
              <Mic className="h-6 w-6 text-foreground" />
              <span className="font-medium text-foreground">AI Voiceover</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-3">
              <Youtube className="h-6 w-6 text-red-600" />
              <span className="font-medium text-foreground">YouTube Shorts</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-3">
              <Smartphone className="h-6 w-6 text-foreground" />
              <span className="font-medium text-foreground">TikTok</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-3">
              <Zap className="h-6 w-6 text-foreground" />
              <span className="font-medium text-foreground">Auto-Captions</span>
            </div>
          </div>
        </div>
      </section>

      {/* Split headline - Scale without compromising */}
      <section className="w-full py-20 md:py-28">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <h2 className="text-center text-2xl font-semibold leading-tight text-foreground md:text-4xl md:leading-tight">
            Scale your{" "}
            <a href="#" className="underline underline-offset-4 hover:no-underline">
              channel
            </a>{" "}
            without compromising{" "}
            <a href="#" className="underline underline-offset-4 hover:no-underline">
              your privacy
            </a>
            .
          </h2>
        </div>
      </section>

      {/* Create once, publish everywhere */}
      <section className="w-full border-t border-border bg-muted/30 py-20 md:py-28">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold text-foreground md:text-4xl">
              Create once, publish everywhere.
            </h2>
            <p className="mt-4 text-muted-foreground">
              When you create a video in Supervideo, publish it to YouTube and
              TikTok with one click.
            </p>
            <div className="mt-8 flex items-center justify-center gap-4">
              <Globe className="h-12 w-12 text-muted-foreground" />
            </div>
          </div>
        </div>
      </section>

      {/* Text-to-Video feature - Vercel code block style */}
      <section className="w-full py-20 md:py-28">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
            Text-to-Video
          </h2>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Describe your idea. AI writes the script and generates the video.
            Natural voiceover and captions included.
          </p>
          <div className="mt-8 overflow-hidden rounded-lg border border-border bg-muted/50">
            <pre className="overflow-x-auto p-6 text-sm text-foreground md:p-8">
              <code>{`// Type your topic
"The day Apollo 11 landed on the moon"

// AI generates everything
→ Script
→ Voiceover  
→ Visuals
→ Captions

// Publish to YouTube & TikTok`}</code>
            </pre>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Works with any topic: history, science, true crime, adventure, and{" "}
            <a href="#" className="underline hover:no-underline">
              many more
            </a>
            .
          </p>
        </div>
      </section>

      {/* Create your first video in seconds */}
      <section className="w-full border-t border-border bg-muted/30 py-20 md:py-28">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <h2 className="text-2xl font-semibold text-foreground md:text-4xl">
            Create your first video in seconds.
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            <li className="flex items-start gap-3 text-muted-foreground">
              <span className="text-foreground">✓</span>
              No credit card required
            </li>
            <li className="flex items-start gap-3 text-muted-foreground">
              <span className="text-foreground">✓</span>
              Previews before publishing
            </li>
            <li className="flex items-start gap-3 text-muted-foreground">
              <span className="text-foreground">✓</span>
              Wide range of topics and styles
            </li>
            <li className="flex items-start gap-3 text-muted-foreground">
              <span className="text-foreground">✓</span>
              Publish to YouTube and TikTok
            </li>
          </ul>
          <div className="mt-12 flex gap-4 overflow-x-auto pb-4">
            {TEMPLATES.map((t) => (
              <div
                key={t.name}
                className="flex min-w-[140px] shrink-0 flex-col items-center gap-3 rounded-lg border border-border bg-background p-6"
              >
                <span className="text-2xl">{t.icon}</span>
                <span className="text-sm font-medium text-foreground">
                  {t.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA - Start Deploying style */}
      <section className="w-full border-t border-border py-20 md:py-28">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
              Start creating
            </h2>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <span
                className={
                  buttonVariants({ size: "lg" }) +
                  " min-h-[44px] cursor-default px-8"
                }
              >
                Get Started Free
              </span>
              <span
                className={
                  buttonVariants({ variant: "outline", size: "lg" }) +
                  " min-h-[44px] cursor-default px-8"
                }
              >
                View Pricing
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
