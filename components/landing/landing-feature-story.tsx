import { DeferredBeforeAfterSlider } from "@/components/deferred-before-after-slider";
import { MarketingProductStage } from "@/components/landing/marketing-product-stage";
import { HOME_SECTION } from "@/lib/landing-home";
import { cn } from "@/lib/utils";

export type LandingFeatureStoryProps = {
  eyebrow: string;
  title: string;
  body: string;
  beforeSrc: string;
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  /** Flip text/visual on desktop */
  reverse?: boolean;
  className?: string;
};

export function LandingFeatureStory({
  eyebrow,
  title,
  body,
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  reverse = false,
  className,
}: LandingFeatureStoryProps) {
  return (
    <article
      className={cn(
        "grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16",
        className
      )}
    >
      <div className={cn(reverse && "md:order-2")}>
        <p className={HOME_SECTION.eyebrow}>{eyebrow}</p>
        <h2 className={HOME_SECTION.title}>{title}</h2>
        <p className={HOME_SECTION.body}>{body}</p>
      </div>
      <div className={cn(reverse && "md:order-1")}>
        <MarketingProductStage frameClassName="aspect-[4/3]">
          <DeferredBeforeAfterSlider
            beforeSrc={beforeSrc}
            afterSrc={afterSrc}
            beforeLabel="Before"
            afterLabel="After"
            beforeAlt={beforeAlt}
            afterAlt={afterAlt}
            sizes="(min-width: 768px) 50vw, 100vw"
            variant="home"
          />
        </MarketingProductStage>
      </div>
    </article>
  );
}
