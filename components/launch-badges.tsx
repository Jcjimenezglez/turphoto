import { LAUNCH_BADGES } from "@/lib/launch-badges";
import { MARKETING_SHELL } from "@/lib/marketing-section";

export function LaunchBadges() {
  if (LAUNCH_BADGES.length === 0) return null;

  return (
    <section
      aria-label="Launch badges"
      className="w-full border-t border-black/[0.06] bg-[#F6F5F2]"
    >
      <div
        className={`${MARKETING_SHELL} flex flex-col items-center gap-5 py-10 md:py-12`}
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Featured on
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
          {LAUNCH_BADGES.map((badge) => (
            <li key={badge.id}>
              <a
                href={badge.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block opacity-90 transition-opacity hover:opacity-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- external launch embed SVGs */}
                <img
                  src={badge.imageSrc}
                  alt={badge.alt}
                  width={badge.width}
                  height={badge.height}
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
