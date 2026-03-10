"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, ArrowRight, Loader2, Download, Share2 } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";

const VOICES = [
  { id: "adam", name: "Adam", desc: "Male, middle-aged" },
  { id: "charlotte", name: "Charlotte", desc: "Female, young" },
  { id: "will", name: "Will", desc: "Male, young" },
  { id: "bryan", name: "Bryan", desc: "Male, old" },
  { id: "audrey", name: "Audrey", desc: "Female, middle-aged" },
];

const MOCK_SCRIPT = `[Opening - Hook]
Did you know that the average person spends 2 hours a day on social media?

[Body]
That's 730 hours a year. Imagine what you could accomplish with that time. But here's the thing—social media isn't going anywhere. So why not use it to your advantage?

[Conclusion]
Create content that matters. Share your passion. Build your audience. The algorithm rewards consistency.

[CTA]
Follow for more. See you in the next one.`;

type SubtitleSegment = { start: number; end: number; text: string };

export function CreatorStepper() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [prompt, setPrompt] = useState("");
  const [script, setScript] = useState("");
  const [voice, setVoice] = useState("adam");
  const [generatingScript, setGeneratingScript] = useState(false);
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [subtitles, setSubtitles] = useState<SubtitleSegment[]>([
    { start: 0, end: 3, text: "Opening - Hook" },
    { start: 3, end: 8, text: "Did you know..." },
    { start: 8, end: 12, text: "That's 730 hours a year" },
    { start: 12, end: 18, text: "Conclusion" },
    { start: 18, end: 22, text: "CTA" },
  ]);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  async function handleGenerateScript() {
    setGeneratingScript(true);
    await new Promise((r) => setTimeout(r, 1500));
    setScript(
      prompt
        ? `Based on your idea: "${prompt}"\n\n${MOCK_SCRIPT}`
        : MOCK_SCRIPT
    );
    setGeneratingScript(false);
    setStep(2);
  }

  async function handleGenerateVideo() {
    setGeneratingVideo(true);
    await new Promise((r) => setTimeout(r, 2500));
    setVideoReady(true);
    setGeneratingVideo(false);
    setStep(5);
  }

  return (
    <div className="container max-w-2xl px-4 py-8 md:px-6">
      {/* Step indicator */}
      <div className="mb-8 flex items-center gap-2">
        {[1, 2, 3, 4, 5, 6].map((s) => (
          <div
            key={s}
            className={`h-2 flex-1 rounded-full ${
              s <= step ? "bg-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>

      {/* Step 1: Prompt */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Describe your video idea</CardTitle>
            <CardDescription>
              Type a topic, story, or concept. AI will generate the script.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="e.g. The day Apollo 11 landed on the moon"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-[120px] resize-none"
            />
            <Button
              className="w-full min-h-[44px]"
              onClick={handleGenerateScript}
              disabled={generatingScript}
            >
              {generatingScript ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating script...
                </>
              ) : (
                "Generate script"
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Script */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Your script</CardTitle>
            <CardDescription>Edit the script if needed, then continue.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              className="min-h-[200px] resize-none"
            />
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={() => setStep(3)}>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Voice */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Choose voice</CardTitle>
            <CardDescription>
              Select the AI voice for your video narration.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={voice} onValueChange={(v) => setVoice(v ?? "adam")}>
              <SelectTrigger className="w-full min-h-[44px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VOICES.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    <span className="font-medium">{v.name}</span>
                    <span className="text-muted-foreground"> — {v.desc}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setStep(2)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={() => setStep(4)}>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Generate video */}
      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>Generate video</CardTitle>
            <CardDescription>
              Create your video with AI. This may take a minute.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {generatingVideo ? (
              <div className="space-y-2">
                <Skeleton className="h-[200px] w-full rounded-lg" />
                <p className="text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating video...
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  Click below to start generation. Your credits will be used.
                </p>
                <Button
                  className="w-full min-h-[44px]"
                  onClick={() => handleGenerateVideo()}
                >
                  Generate video
                </Button>
              </>
            )}
            <Button variant="outline" onClick={() => setStep(3)}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 5: Subtitles */}
      {step === 5 && (
        <Card>
          <CardHeader>
            <CardTitle>Subtitles</CardTitle>
            <CardDescription>
              Edit subtitle segments. Times are in seconds.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="aspect-video w-full rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
              Video preview placeholder
            </div>
            <div className="space-y-2">
              {subtitles.map((seg, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Input
                    type="number"
                    value={seg.start}
                    onChange={(e) => {
                      const next = [...subtitles];
                      next[i] = { ...next[i], start: Number(e.target.value) };
                      setSubtitles(next);
                    }}
                    className="w-16"
                  />
                  <span className="text-muted-foreground">-</span>
                  <Input
                    type="number"
                    value={seg.end}
                    onChange={(e) => {
                      const next = [...subtitles];
                      next[i] = { ...next[i], end: Number(e.target.value) };
                      setSubtitles(next);
                    }}
                    className="w-16"
                  />
                  <Input
                    value={seg.text}
                    onChange={(e) => {
                      const next = [...subtitles];
                      next[i] = { ...next[i], text: e.target.value };
                      setSubtitles(next);
                    }}
                    className="flex-1"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setStep(4)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={() => setStep(6)}>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 6: Output */}
      {step === 6 && (
        <Card>
          <CardHeader>
            <CardTitle>Your video is ready</CardTitle>
            <CardDescription>
              Download or publish to YouTube and TikTok.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="aspect-video w-full rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
              Video preview placeholder
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Button className="min-h-[44px] flex-1">
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Link
                href="/settings"
                className={buttonVariants({ variant: "outline" }) + " min-h-[44px] flex-1 inline-flex items-center justify-center"}
              >
                <Share2 className="mr-2 h-4 w-4" />
                Publish to YouTube / TikTok
              </Link>
            </div>
            <Button variant="ghost" onClick={() => router.push("/dashboard")}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Upgrade modal - shown when user has no credits */}
      <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upgrade to generate</DialogTitle>
            <DialogDescription>
              You need credits to generate videos. Subscribe to a plan to get started.
            </DialogDescription>
          </DialogHeader>
          <Link href="/pricing" className={buttonVariants()}>
            View Plans
          </Link>
        </DialogContent>
      </Dialog>
    </div>
  );
}
