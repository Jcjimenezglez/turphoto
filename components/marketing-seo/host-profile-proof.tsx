import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { HostProfileData } from "@/lib/seo/marketing-pages";
import { MARKETING_SHELL_WIDE } from "@/lib/marketing-section";
import { TuroCtaButton } from "@/components/marketing-seo/turo-cta-button";

type Props = {
  hostProfile: HostProfileData;
  hostName: string;
  turoUrl?: string;
};

export function HostProfileProof({ hostProfile, hostName, turoUrl }: Props) {
  const stats = hostProfile.turoStats;
  const listingImages = hostProfile.listingImages ?? [];

  return (
    <section className="w-full py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-8 max-w-2xl text-left">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Verified Turo host
          </p>
          <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
            {hostName} on Turo
          </h2>
          {hostProfile.fleetHighlight ? (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              {hostProfile.fleetHighlight}
            </p>
          ) : null}
          {turoUrl ? (
            <div className="mt-5">
              <TuroCtaButton name={hostName} href={turoUrl} size="lg" />
            </div>
          ) : null}
        </div>

        {listingImages.length > 0 ? (
          <div className="mb-10">
            <p className="mb-4 text-sm font-medium text-foreground">
              Cars guests see on their Turo page
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {listingImages.map((image) => (
                <div
                  key={image.src}
                  className="overflow-hidden rounded-xl border border-black/[0.08] bg-card"
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={1024}
                    height={546}
                    className="h-auto w-full object-cover"
                    sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          {hostProfile.turoProfileImage ? (
            <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-card">
              <Image
                src={hostProfile.turoProfileImage}
                alt={
                  stats
                    ? `${hostName} Turo host profile — ${stats.trips} trips, ${stats.rating} rating, ${stats.yearsHosting} years hosting`
                    : `${hostName} Turo host profile`
                }
                width={640}
                height={640}
                unoptimized
                className="h-auto w-full object-cover object-top"
                sizes="(min-width: 1024px) 720px, 100vw"
              />
            </div>
          ) : null}

          <div className="space-y-6">
            {stats ? (
              <div className="grid grid-cols-2 gap-3">
                <StatCard label="Trips" value={stats.trips.toLocaleString()} />
                <StatCard label="Rating" value={`${stats.rating}`} showStar />
                <StatCard label="Years hosting" value={`${stats.yearsHosting}`} />
                <StatCard label="Fleet size" value={`${stats.fleetSize}`} />
              </div>
            ) : null}

            {hostProfile.allStarHost ? (
              <p className="text-sm font-medium text-foreground">All-Star Host on Turo</p>
            ) : null}

            {hostProfile.workflowChanges?.length ? (
              <div>
                <h3 className="text-sm font-semibold text-foreground">What changed in their workflow</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {hostProfile.workflowChanges.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-foreground">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {hostProfile.guestReview ? (
              <blockquote className="rounded-xl border border-black/[0.08] bg-[#F6F5F2] p-5">
                <p className="text-sm leading-relaxed text-foreground">
                  &ldquo;{hostProfile.guestReview.quote}&rdquo;
                </p>
                <footer className="mt-3 text-sm text-muted-foreground">— {hostProfile.guestReview.author}, Turo guest</footer>
              </blockquote>
            ) : null}

            {turoUrl ? (
              <TuroCtaButton name={hostName} href={turoUrl} />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function StatCard({
  label,
  value,
  showStar,
}: {
  label: string;
  value: string;
  showStar?: boolean;
}) {
  return (
    <div className="rounded-xl border border-black/[0.08] bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 flex items-center gap-1 text-xl font-semibold text-foreground">
        {value}
        {showStar ? <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden /> : null}
      </p>
    </div>
  );
}

export function HostProfileMiniStats({
  hostProfile,
  storyHref,
}: {
  hostProfile: HostProfileData;
  storyHref?: string;
}) {
  const stats = hostProfile.turoStats;
  if (!stats && !storyHref) return null;

  return (
    <div className="mt-4 space-y-3">
      {stats ? (
        <p className="text-xs text-muted-foreground">
          {stats.trips.toLocaleString()} trips · {stats.rating} rating · {stats.fleetSize} vehicles
          {hostProfile.allStarHost ? " · All-Star Host" : ""}
        </p>
      ) : null}
      {storyHref ? (
        <Link
          href={storyHref}
          className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          Read full story →
        </Link>
      ) : null}
    </div>
  );
}
