import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import {
  ArrowRight,
  AudioLines,
  Captions,
  Clapperboard,
  Layers3,
  Music4,
  Play,
  Sparkles,
  Star,
  TrendingUp,
  WandSparkles,
  Youtube,
  Smartphone,
} from "lucide-react";

const CREATOR_NAMES = [
  "MimiBG",
  "JoseAlberto",
  "Samuel Rondot",
  "teachersusie97",
  "Javiermfm",
];

const HERO_VIDEOS = [
  {
    title: "The Cleopatra Effect",
    label: "History",
    accent: "from-violet-400/80 via-fuchsia-300/60 to-orange-200",
    position: "md:translate-y-10",
  },
  {
    title: "The saddest story on Everest",
    label: "Adventure",
    accent: "from-sky-300/80 via-cyan-200/70 to-indigo-100",
    position: "md:-translate-y-6",
  },
  {
    title: "The day Apollo 11 landed on the moon",
    label: "Space",
    accent: "from-amber-200 via-orange-300/70 to-rose-200",
    position: "md:translate-y-14",
  },
];

const NICHE_CARDS = [
  { title: "Life with dinosaurs", tone: "from-lime-200 via-emerald-100 to-teal-100" },
  { title: "The Story of Julius Caesar", tone: "from-stone-200 via-amber-100 to-orange-100" },
  { title: "Turn images into videos", tone: "from-sky-200 via-indigo-100 to-violet-100" },
  { title: "The story of Cleopatra", tone: "from-fuchsia-200 via-rose-100 to-orange-100" },
  { title: "Apollo 11 Moon Landing", tone: "from-slate-300 via-slate-200 to-indigo-100" },
  { title: "Japanese Ink Style", tone: "from-zinc-300 via-zinc-100 to-neutral-50" },
];

const VOICES = [
  { name: "Adam", meta: "Male, middle-aged" },
  { name: "Charlotte", meta: "Female, young" },
  { name: "Will", meta: "Male, young" },
  { name: "Audrey", meta: "Female, middle-aged" },
];

const VIDEO_TYPES = [
  {
    title: "Faceless Stories",
    description:
      "Create viral faceless videos with AI-generated visuals and voiceovers. Perfect for YouTube Shorts and TikTok.",
  },
  {
    title: "Long Form Videos",
    description:
      "Generate 10 to 30 minute documentaries and educational content automatically.",
  },
  {
    title: "AI ASMR",
    description:
      "Create relaxing ASMR content with soothing voices, ambient audio, and satisfying visuals.",
  },
  {
    title: "Product Explainers",
    description:
      "Turn a simple prompt into a polished promo video with captions and soundtrack.",
  },
];

const FEATURE_LIST = [
  {
    icon: Youtube,
    title: "Create YouTube Shorts",
    description: "Create YouTube Shorts with AI generated content. No need to record anything.",
  },
  {
    icon: Smartphone,
    title: "Create viral TikTok videos",
    description: "Create TikTok videos that go viral. No need to dance or lip sync.",
  },
  {
    icon: WandSparkles,
    title: "100% powered by AI",
    description: "Script, visuals, voice, captions, and pacing are all generated in one flow.",
  },
  {
    icon: AudioLines,
    title: "AI generated voiceovers",
    description: "Use realistic voices to narrate every story without recording yourself.",
  },
  {
    icon: Captions,
    title: "Beautiful captions",
    description: "Every video ships with bold, customizable captions that feel social-native.",
  },
  {
    icon: Music4,
    title: "Background music",
    description: "Add soundtrack layers to make every video feel more polished and engaging.",
  },
];

function VideoMock({
  title,
  label,
  accent,
  position,
}: {
  title: string;
  label: string;
  accent: string;
  position: string;
}) {
  return (
    <article
      className={`float-medium card-hover ${position} relative w-full max-w-[220px] shrink-0 rounded-[2rem] border border-border/70 bg-card p-3 shadow-[0_30px_80px_-35px_rgba(15,23,42,0.28)]`}
    >
      <div className={`shine-border relative aspect-[9/16] overflow-hidden rounded-[1.4rem] bg-gradient-to-br ${accent}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.82),transparent_45%)]" />
        <div className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
          {label}
        </div>
        <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-border/60 bg-card p-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-primary-foreground">
              <Play className="h-4 w-4 fill-current" />
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-semibold text-card-foreground">{title}</p>
              <p className="mt-1 text-xs text-muted-foreground">AI video preview</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function FeatureMock({
  title,
  tone,
}: {
  title: string;
  tone: string;
}) {
  return (
    <article className="card-hover overflow-hidden rounded-[1.75rem] border border-border/70 bg-card">
      <div className={`aspect-[4/3] bg-gradient-to-br ${tone}`} />
      <div className="p-5">
        <p className="text-sm font-semibold text-foreground">{title}</p>
      </div>
    </article>
  );
}

export default function LandingPage() {
  return (
    <div className="landing-grid relative min-h-screen overflow-hidden bg-background">
      <div className="hero-orb left-[-8rem] top-24 h-72 w-72 bg-fuchsia-200" />
      <div className="hero-orb right-[-6rem] top-32 h-80 w-80 bg-sky-200" />

      <section className="relative w-full pt-14 pb-20 md:pt-24 md:pb-28">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="pulse-soft mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-muted/90 px-4 py-2 text-sm text-muted-foreground shadow-sm">
              <Sparkles className="h-4 w-4 text-violet-500" />
              Powered by AI
            </div>
            <h1 className="text-balance text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl md:text-7xl md:leading-[1.02]">
              Grow your YouTube & TikTok views.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-lg leading-8 text-muted-foreground sm:text-xl">
              Create viral faceless videos on autopilot. Supervideo turns a simple
              idea into script, visuals, voiceover, captions, and a vertical video
              ready to publish.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/sign-up"
                className={`${buttonVariants({ size: "lg" })} min-h-[48px] w-full px-8 shadow-lg shadow-black/10 sm:w-auto`}
                aria-label="Get started with Supervideo"
              >
                Get Started
              </Link>
              <Link
                href="/pricing"
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] w-full bg-muted/80 px-8 sm:w-auto`}
                aria-label="View pricing plans"
              >
                View Pricing
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm">
              <span className="rounded-full border border-border bg-muted px-4 py-2 text-foreground">No camera required</span>
              <span className="rounded-full border border-border bg-muted px-4 py-2 text-foreground">Made for Shorts and TikTok</span>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-center gap-10">
            <div className="flex w-full flex-col items-center justify-center gap-6 md:flex-row md:gap-8">
              {HERO_VIDEOS.map((video) => (
                <VideoMock key={video.title} {...video} />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {CREATOR_NAMES.map((name) => (
                <span
                  key={name}
                  className="rounded-full border border-border bg-muted px-4 py-2 text-sm text-foreground"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Social proof: avatars + stars + Trusted by */}
      <section className="w-full border-y border-border bg-muted/40 py-12 md:py-16">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="flex flex-col items-center justify-center gap-6">
            <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
              <div className="flex -space-x-3 sm:-space-x-4">
                {[
                  { name: "Mimi+BG", bg: "8b5cf6" },
                  { name: "Jose+Alberto", bg: "06b6d4" },
                  { name: "Samuel+R", bg: "f59e0b" },
                  { name: "Teacher+Susie", bg: "ec4899" },
                  { name: "Javier+FM", bg: "10b981" },
                  { name: "Alex+Creator", bg: "6366f1" },
                ].map((avatar, i) => (
                  <a
                    key={avatar.name}
                    href="#"
                    className="relative block overflow-hidden rounded-[12px] border-2 border-card bg-muted shadow-md ring-2 ring-background transition-transform hover:z-10 hover:scale-105"
                    style={{ zIndex: 6 - i }}
                    aria-hidden
                  >
                    <img
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(avatar.name)}&size=80&background=${avatar.bg}&color=fff`}
                      alt=""
                      width={56}
                      height={56}
                      className="block h-12 w-12 object-cover sm:h-14 sm:w-14"
                    />
                  </a>
                ))}
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className="h-5 w-5 fill-amber-400 text-amber-400 sm:h-6 sm:w-6"
                    aria-hidden
                  />
                ))}
              </div>
            </div>
            <p className="text-center text-base font-medium text-foreground sm:text-lg">
              Trusted by 27,000+ creators
            </p>
          </div>
        </div>
      </section>

      <section className="w-full border-y border-border bg-muted/40 py-18">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Create unique faceless videos for every niche
              </p>
              <h2 className="mt-4 max-w-xl text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl">
                From history stories to AI-generated explainers.
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
                StoryShort works because it feels visual and immediate. We are doing
                the same for Supervideo: fast topic exploration, striking vertical
                thumbnails, and content formats that are built to keep people
                watching.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {NICHE_CARDS.map((card) => (
                <FeatureMock key={card.title} {...card} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-20 md:py-28">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Telling stories has never been this easy
              </p>
              <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl">
                The most powerful text-to-video flow for short-form creators.
              </h2>
              <p className="mt-5 text-lg leading-8 text-muted-foreground">
                Generate a script with AI, choose a style, pick a voice, add a
                soundtrack, and get a polished vertical video in seconds.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.4rem] border border-border/70 bg-card p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                    <Clapperboard className="h-5 w-5" />
                  </div>
                  <p className="mt-4 font-semibold text-foreground">AI scriptwriting</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Hook, pacing, structure, and CTA generated from a single idea.
                  </p>
                </div>
                <div className="rounded-[1.4rem] border border-border/70 bg-card p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                    <Layers3 className="h-5 w-5" />
                  </div>
                  <p className="mt-4 font-semibold text-foreground">Layered scenes</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Fake images, dynamic compositions, captions, and motion-ready layouts.
                  </p>
                </div>
              </div>
            </div>

            <div className="card-hover overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-[0_30px_80px_-35px_rgba(15,23,42,0.25)]">
              <div className="flex items-center justify-between border-b border-border/70 px-6 py-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">Supervideo Creator</p>
                  <p className="text-xs text-muted-foreground">Prompt to video in one workspace</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                  Ready to publish
                </span>
              </div>
              <div className="grid gap-5 p-6 md:grid-cols-[1fr_240px]">
                <div className="space-y-4">
                  <div className="rounded-[1.4rem] border border-border bg-muted/35 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Prompt
                    </p>
                    <p className="mt-2 text-sm leading-6 text-foreground">
                      "Create a faceless short about the day Apollo 11 landed on the moon with a
                      strong hook, cinematic visuals, and captions."
                    </p>
                  </div>
                  <div className="rounded-[1.4rem] border border-border bg-muted/60 p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-foreground">Script</p>
                      <span className="text-xs text-muted-foreground">AI is writing...</span>
                    </div>
                    <div className="mt-4 space-y-2">
                      <div className="h-2 rounded-full bg-slate-200" />
                      <div className="h-2 w-[88%] rounded-full bg-slate-200" />
                      <div className="h-2 w-[76%] rounded-full bg-slate-200" />
                      <div className="h-2 w-[66%] rounded-full bg-slate-200" />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-[1.2rem] border border-border bg-muted/60 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                        Style
                      </p>
                      <p className="mt-2 text-sm font-medium text-foreground">Cinematic realism</p>
                    </div>
                    <div className="rounded-[1.2rem] border border-border bg-muted/60 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                        Voice
                      </p>
                      <p className="mt-2 text-sm font-medium text-foreground">Josh, deep narration</p>
                    </div>
                    <div className="rounded-[1.2rem] border border-border bg-muted/60 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                        Music
                      </p>
                      <p className="mt-2 text-sm font-medium text-foreground">Ghost Arpeggios</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-[1.6rem] border border-border bg-muted/35 p-4">
                  <div className="mx-auto flex aspect-[9/16] max-w-[190px] flex-col overflow-hidden rounded-[1.4rem] border border-border bg-card shadow-sm">
                    <div className="h-28 bg-gradient-to-br from-fuchsia-200 via-orange-100 to-amber-100" />
                    <div className="flex-1 p-3">
                      <div className="rounded-xl bg-black px-3 py-2 text-xs font-semibold leading-5 text-white">
                        One small step for man...
                      </div>
                      <div className="mt-3 space-y-2">
                        <div className="h-2 rounded-full bg-slate-200" />
                        <div className="h-2 w-[82%] rounded-full bg-slate-200" />
                      </div>
                      <span className="mt-4 inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                        Vertical preview
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full border-y border-border bg-muted/40 py-20 md:py-24">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <article className="card-hover rounded-[2rem] border border-border/70 bg-card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-foreground">AI photo style scenes</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Use fake visuals for now and keep the whole landing believable with polished
                placeholder frames and editorial gradients.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="aspect-square rounded-[1.2rem] bg-gradient-to-br from-violet-200 to-pink-100" />
                <div className="aspect-square rounded-[1.2rem] bg-gradient-to-br from-sky-200 to-indigo-100" />
                <div className="aspect-square rounded-[1.2rem] bg-gradient-to-br from-amber-200 to-orange-100" />
                <div className="aspect-square rounded-[1.2rem] bg-gradient-to-br from-emerald-200 to-lime-100" />
              </div>
            </article>

            <article className="card-hover rounded-[2rem] border border-border/70 bg-card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                <AudioLines className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-foreground">Automatic voiceover</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Use ElevenLabs-style voice cards to make the product feel alive before the real
                assets are ready.
              </p>
              <div className="mt-5 space-y-3">
                {VOICES.map((voice, index) => (
                  <div
                    key={voice.name}
                    className={`rounded-[1.2rem] border border-border bg-muted/60 p-4 ${index === 2 ? "shine-border" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{voice.name}</p>
                        <p className="text-sm text-muted-foreground">{voice.meta}</p>
                      </div>
                      <span className="rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background">
                        {index === 2 ? "Playing" : "Preview"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="card-hover rounded-[2rem] border border-border/70 bg-card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Captions className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-foreground">Beautiful customizable captions</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Keep the same StoryShort energy with bold subtitles, visible timing, and strong
                contrast over the preview.
              </p>
              <div className="mt-5 overflow-hidden rounded-[1.3rem] border border-border bg-muted/40">
                <div className="aspect-[4/5] bg-gradient-to-br from-zinc-900 via-zinc-700 to-zinc-800 p-5">
                  <div className="flex h-full items-end">
                    <div className="rounded-2xl bg-white px-4 py-3 text-lg font-extrabold leading-tight text-black shadow-lg">
                      Horror Story
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="w-full py-20 md:py-24">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Turn prompts into videos at ultra speed
            </p>
            <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl">
              What if you could publish daily without lifting a finger?
            </h2>
            <p className="mt-5 text-lg leading-8 text-muted-foreground">
              That is the promise behind StoryShort, and it is exactly the mood this landing now
              follows: fast creation, faceless formats, and publishing built for growth.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {VIDEO_TYPES.map((item) => (
              <article
                key={item.title}
                className="card-hover rounded-[1.8rem] border border-border/70 bg-card p-6"
              >
                <div className="flex items-center gap-2 text-amber-500">
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-foreground">
                  Try it now
                  <ArrowRight className="h-4 w-4" />
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full border-y border-border bg-muted/40 py-20 md:py-24">
        <div className="container mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Creating viral faceless videos has never been so easy
            </p>
            <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl">
              Everything you need to grow your YouTube Shorts and TikTok views.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {FEATURE_LIST.map((feature) => (
              <article
                key={feature.title}
                className="card-hover rounded-[1.8rem] border border-border/70 bg-card p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-foreground">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{feature.description}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex items-center justify-center gap-3 rounded-[1.6rem] border border-border/70 bg-card px-6 py-5 text-center text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4 text-foreground" />
            And much more. New creator workflows, styles, and publishing improvements every week.
          </div>
        </div>
      </section>

      <section className="w-full py-22 md:py-28">
        <div className="container mx-auto max-w-5xl px-4 md:px-6">
          <div className="shine-border relative overflow-hidden rounded-[2.4rem] border border-border bg-card px-6 py-14 text-center shadow-lg md:px-12">
            <div className="hero-orb left-6 top-6 h-28 w-28 bg-violet-200 opacity-50" />
            <div className="hero-orb bottom-6 right-6 h-28 w-28 bg-sky-200 opacity-50" />
            <p className="relative text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Say goodbye to boring videos
            </p>
            <h2 className="relative mt-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl">
              Build faceless channels that actually look worth watching.
            </h2>
            <p className="relative mx-auto mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
              Start with fake visuals today, swap in real assets later, and keep the landing page
              looking premium from the start.
            </p>
            <div className="relative mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/sign-up"
                className={`${buttonVariants({ size: "lg" })} min-h-[48px] px-8 shadow-md`}
                aria-label="Get started with Supervideo"
              >
                Get Started
              </Link>
              <Link
                href="/pricing"
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] bg-muted/80 px-8`}
                aria-label="View pricing plans"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
