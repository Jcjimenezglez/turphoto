import Image from "next/image";
import Link from "next/link";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { HomeGallery } from "@/components/home-gallery";
import { buttonVariants } from "@/lib/button-variants";
import { ProductFaqs } from "@/components/product-faqs";
import { LandingCta } from "@/components/landing-cta";

const LOCATION_EXAMPLES = [
  { name: "Rickenbacker Causeway", desc: "Bridge to Key Biscayne with Miami skyline across the bay. Day lighting.", before: "/locations/rickenbacker-original.png", after: "/locations/rickenbacker-improved.png" },
  { name: "MacArthur Causeway", desc: "Bridge across Biscayne Bay. Miami skyline, turquoise water, boats. Day lighting.", before: "/locations/macarthur-causeway-original.png", after: "/locations/macarthur-causeway-improved.png" },
  { name: "Key Biscayne", desc: "Island park. Palm trees, turquoise ocean, tropical beachfront. Day lighting.", before: "/locations/key-biscayne-original.png", after: "/locations/key-biscayne-improved.png" },
  { name: "Old Cutler Road", desc: "Coral Gables. Scenic tree-lined road with iconic banyan canopy. Day lighting.", before: "/locations/old-cutler-original.png", after: "/locations/old-cutler-improved.png" },
  { name: "Miami Beach", desc: "Ocean, palms, iconic beachfront. Sunset lighting.", before: "/locations/miami-beach-original.png", after: "/locations/miami-beach-improved.png" },
  { name: "Wynwood", desc: "Arts district. Colorful street art murals, cobblestone streets. Day lighting.", before: "/locations/wynwood-original.png", after: "/locations/wynwood-improved.png" },
  { name: "Design District", desc: "Miami. Modern architecture, luxury retail. Cloudy lighting.", before: "/locations/design-district-original.png", after: "/locations/design-district-improved.png" },
];

const WHAT_YOU_GET = [
  { title: "Upload", desc: "Add 1–15 photos from your driveway or garage. Set location and lighting.", img: "/what-you-get/upload.png", imgMobile: "/what-you-get/upload-mobile.png", alt: "Upload your car photos" },
  { title: "Pick Location", desc: "Choose a background or use Pick for me. Ocean view, urban, marina, and more.", img: "/what-you-get/pick-location.png", imgMobile: "/what-you-get/pick-location-mobile.png", alt: "Pick location for your car" },
  { title: "Pick Lighting", desc: "Day, sunrise, sunset, cloudy, or indoor. Or let us pick the best for your car.", img: "/what-you-get/pick-lighting.png", imgMobile: "/what-you-get/pick-lighting-mobile.png", alt: "Pick lighting" },
  { title: "Export", desc: "Turo-ready format in one click. Download or share.", img: "/what-you-get/export.png", imgMobile: "/what-you-get/export-mobile.png", alt: "Turo-ready export" },
  { title: "Compare", desc: "Slide between original and improved to see the transformation.", img: "/what-you-get/compare-view.png", imgMobile: "/what-you-get/compare-view-mobile.png", alt: "Compare original vs improved" },
  { title: "Original", desc: "Your photo as shot—driveway, garage, or anywhere.", img: "/what-you-get/original.png", imgMobile: "/what-you-get/original-mobile.png", alt: "Original photo" },
  { title: "Improved", desc: "Pro background, better lighting. Ready for your Turo listing.", img: "/what-you-get/improved.png", imgMobile: "/what-you-get/improved-mobile.png", alt: "Improved photo" },
];

export default function ProductPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Examples gallery */}
      <section className="w-full pt-24 pb-16 md:pt-28 md:pb-20">
        <div className="container mx-auto max-w-6xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <h1 className="text-3xl font-bold text-foreground md:text-4xl">
              See what Shoturo can do
            </h1>
          </div>
          <HomeGallery variant="landing" />
        </div>
      </section>

      {/* What you get */}
      <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">What you get</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              No equipment. No experience. No reshoots.
            </h2>
            <div className="mt-6">
              <Link
                href="/pricing"
                className={buttonVariants({ size: "lg" })}
                aria-label="Choose a package"
              >
                Choose a package
              </Link>
            </div>
          </div>
          <div className="grid gap-8 grid-cols-1">
            {WHAT_YOU_GET.map((item) => (
              <article key={item.title} className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="p-6 pb-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
                </div>
                <Image src={item.imgMobile} alt={item.alt} width={800} height={600} className="w-full h-auto object-cover block md:hidden" />
                <Image src={item.img} alt={item.alt} width={800} height={600} className="w-full h-auto object-cover hidden md:block" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Location examples */}
      <section className="w-full border-y border-border bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-4 md:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Location examples</p>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">
              Miami backgrounds for your car
            </h2>
            <div className="mt-6">
              <Link
                href="/pricing"
                className={buttonVariants({ size: "lg" })}
                aria-label="Choose a package"
              >
                Choose a package
              </Link>
            </div>
          </div>
          <div className="grid gap-8 grid-cols-1">
            {LOCATION_EXAMPLES.map((loc) => (
              <article key={loc.name} className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="p-6 pb-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">{loc.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{loc.desc}</p>
                </div>
                <div className="aspect-[4/3] overflow-hidden">
                  <BeforeAfterSlider
                    beforeSrc={loc.before}
                    afterSrc={loc.after}
                    beforeLabel="Original"
                    afterLabel="Improved"
                  />
                </div>
              </article>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            33 locations and counting. More coming soon.
          </p>
        </div>
      </section>

      <ProductFaqs />
      <LandingCta />
    </div>
  );
}
