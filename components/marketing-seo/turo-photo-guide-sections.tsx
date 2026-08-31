import Image from "next/image";
import Link from "next/link";
import { MARKETING_SHELL_NARROW } from "@/lib/marketing-section";
import {
  TURO_CAPTURE_TIPS,
  TURO_LISTING_PHOTO_ANGLE_STEPS,
  TURO_LISTING_PHOTO_UPLOAD_STEPS,
  TURO_PHOTO_BEST_PRACTICES,
  TURO_PROHIBITED_LISTING_PHOTOS,
} from "@/lib/seo/turo-photo-guide-content";

function CropSafeZoneDiagram() {
  return (
    <div
      className="mx-auto mt-6 max-w-md rounded-xl border border-black/[0.06] bg-muted/30 p-6"
      aria-label="Diagram: Turo may crop about 20% from uploaded listing photo edges"
    >
      <div className="relative aspect-[4/3] rounded-lg border-2 border-dashed border-primary/40 bg-background p-4">
        <div className="absolute inset-2 rounded border border-primary/20 bg-primary/5" />
        <div className="relative flex h-full items-center justify-center">
          <div className="rounded-lg bg-muted px-6 py-3 text-center text-xs font-medium text-foreground">
            Keep the full car here
          </div>
        </div>
        <span className="absolute -top-2 left-3 bg-background px-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          Safe zone
        </span>
        <span className="absolute -bottom-2 right-3 bg-background px-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          ~20% may be cropped on upload
        </span>
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Based on Turo&apos;s public listing photos guide: step back so bumpers, wheels, and roofline
        stay visible after upload.
      </p>
    </div>
  );
}

function SectionShell({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="w-full border-b border-black/[0.06] py-14 md:py-16">
      <div className={MARKETING_SHELL_NARROW}>
        <h2 className="text-[1.75rem] font-medium text-foreground md:text-[2.125rem]">{title}</h2>
        {description ? (
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

export function TuroPhotoGuideSections() {
  return (
    <>
      <SectionShell
        id="upload-photos"
        title="Adding or changing listing photos on Turo"
        description="From Turo's Help Center workflow—do this before you worry about editing."
      >
        <ol className="space-y-4">
          {TURO_LISTING_PHOTO_UPLOAD_STEPS.map((step, index) => (
            <li key={step} className="flex gap-4 text-sm leading-relaxed text-muted-foreground">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-semibold text-foreground">
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted-foreground">
          Your listing needs at least one photo. If you only have one image and want to replace it,
          upload a second photo first, then delete the original—Turo&apos;s guide notes you cannot
          swap a single-photo listing in one step.
        </p>
      </SectionShell>

      <SectionShell
        id="best-practices"
        title="Listing photo best practices (from Turo's guide)"
        description="These three rules appear in Turo's official listing photos article and on their photography tips page."
      >
        <div className="space-y-10">
          {TURO_PHOTO_BEST_PRACTICES.map((block) => (
            <article key={block.title} className="rounded-2xl border border-black/[0.06] bg-background p-6 md:p-8">
              <h3 className="text-lg font-semibold text-foreground">{block.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{block.body}</p>
              {block.tip ? (
                <p className="mt-4 rounded-lg bg-muted/50 px-4 py-3 text-sm text-foreground">
                  <span className="font-medium">Tip: </span>
                  {block.tip}
                </p>
              ) : null}
              {block.showCropDiagram ? <CropSafeZoneDiagram /> : null}
            </article>
          ))}
        </div>
      </SectionShell>

      <SectionShell
        id="suggested-angles"
        title="Suggested listing photos (from Turo's guide)"
        description="Turo asks hosts to walk around the vehicle and take at least 10 photos from the angles shown in their listing photos article. The frames below follow that list, with crop-buffer notes on every exterior."
      >
        <div className="grid gap-8">
          {TURO_LISTING_PHOTO_ANGLE_STEPS.map((angle, index) => (
            <article
              key={angle.title}
              className="overflow-hidden rounded-2xl border border-black/[0.06] bg-background"
            >
              <div className="border-b border-black/[0.06] p-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Angle {index + 1} of {TURO_LISTING_PHOTO_ANGLE_STEPS.length}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-foreground">{angle.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {angle.description}
                </p>
                {angle.bullets?.length ? (
                  <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                    {angle.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" aria-hidden />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <div className="relative aspect-[16/10] bg-muted/20">
                <Image
                  src={angle.image}
                  alt={angle.alt}
                  fill
                  className="object-cover"
                  sizes="(min-width: 768px) 720px, 100vw"
                />
              </div>
            </article>
          ))}
        </div>
      </SectionShell>

      <SectionShell
        id="six-tips"
        title="Six capture tips that match Turo's photography page"
        description="Turo's marketing photography page groups advice into six practical tips. Below is the same intent, with reference frames from Turo's official angle list (shown on our car, not Turo stock art)."
      >
        <div className="grid gap-8">
          {TURO_CAPTURE_TIPS.map((tip, index) => (
            <article
              key={tip.title}
              className="overflow-hidden rounded-2xl border border-black/[0.06] bg-background"
            >
              <div className="border-b border-black/[0.06] p-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Tip {index + 1}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-foreground">{tip.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{tip.body}</p>
                {tip.avoid ? (
                  <p className="mt-3 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Avoid: </span>
                    {tip.avoid}
                  </p>
                ) : null}
              </div>
              {tip.image ? (
                <div className="relative aspect-[16/10] bg-muted/20">
                  <Image
                    src={tip.image}
                    alt={tip.imageAlt ?? tip.title}
                    fill
                    className="object-cover"
                    sizes="(min-width: 768px) 720px, 100vw"
                  />
                </div>
              ) : tip.beforeImage && tip.afterImage ? (
                <div className="grid gap-px bg-border md:grid-cols-2">
                  <div className="relative aspect-[4/3] bg-muted/20">
                    <Image
                      src={tip.beforeImage}
                      alt={`${tip.title} — original photo, same vehicle and camera angle`}
                      fill
                      className="object-cover"
                      sizes="(min-width: 768px) 360px, 100vw"
                    />
                    <span className="absolute left-3 top-3 rounded bg-background/90 px-2 py-1 text-xs font-medium">
                      Weak presentation
                    </span>
                  </div>
                  <div className="relative aspect-[4/3] bg-muted/20">
                    <Image
                      src={tip.afterImage}
                      alt={`${tip.title} — edited result, same vehicle and camera angle`}
                      fill
                      className="object-cover"
                      sizes="(min-width: 768px) 360px, 100vw"
                    />
                    <span className="absolute left-3 top-3 rounded bg-background/90 px-2 py-1 text-xs font-medium">
                      Clearer listing read
                    </span>
                  </div>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </SectionShell>

      <SectionShell
        id="prohibited"
        title="Prohibited listing photos on Turo"
        description="Turo may restrict listings that include the following in listing photos. This list comes from Turo's public Help Center article—confirm current rules before uploading."
      >
        <ul className="space-y-3">
          {TURO_PROHIBITED_LISTING_PHOTOS.map((item) => (
            <li
              key={item}
              className="flex gap-3 rounded-xl border border-black/[0.06] bg-muted/30 px-4 py-3 text-sm leading-relaxed text-foreground"
            >
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-destructive" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted-foreground">
          Turo permits covering license plate information in listing photos. Turo may restrict
          listings that use AI-generated or AI-altered images. Shoturo does not make those photos
          allowed on Turo. If you still want presentation cleanup, follow Turo&apos;s current rules
          and only upload images that accurately show your actual vehicle. Marketplace and
          private-sale photos of the same car are not Turo uploads.
        </p>
      </SectionShell>

      <SectionShell
        id="pro-photography"
        title="Turo professional photography program"
        description="Turo's photographers page describes a pro shoot option in many markets—worth checking before you buy tools or schedule a DIY reshoot."
      >
        <p className="text-sm leading-relaxed text-muted-foreground">
          Turo&apos;s public blog notes that listings with verified professional photos can receive
          more trip requests on average in some markets. If your car is unchanged but your gallery
          is weak, compare a pro shoot, a DIY capture using the angles below, or a presentation
          refresh on photos you already have.
        </p>
        <p className="mt-4">
          <Link
            href="https://turo.com/us/en/car-rental/united-states/photographers"
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Turo photographers program (official)
          </Link>
        </p>
      </SectionShell>
    </>
  );
}
