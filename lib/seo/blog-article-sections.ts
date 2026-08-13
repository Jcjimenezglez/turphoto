import type { ArticleSection } from "@/lib/seo/article-sections";
import { mergeBlogArticleFigures } from "@/lib/seo/blog-visuals";

const TURO_HOST_WORKFLOW: ArticleSection[] = [
  {
    type: "stats",
    title: "What Turo publishes about listing photos",
    description: "Public Help Center and blog guidance hosts cite most often when refreshing a gallery.",
    items: [
      {
        label: "Minimum gallery",
        value: "10+ photos",
        detail: "Interior and exterior angles covering the walk-around Turo describes.",
      },
      {
        label: "Upload crop",
        value: "~20%",
        detail: "Turo crops listing uploads—step back so bumpers and wheels stay visible.",
      },
      {
        label: "Max gallery",
        value: "Up to 20",
        detail: "Turo's search-ranking article notes more good photos can help visibility.",
      },
      {
        label: "Prohibited",
        value: "Stock & AI-altered",
        detail: "Turo restricts stock photography and AI-generated or AI-altered listing images.",
      },
    ],
  },
];

const BLOG_ARTICLE_SECTIONS: Record<string, ArticleSection[]> = {
  "best-ai-photo-editor-for-car-photos-2026": [
    {
      type: "prose",
      id: "2026-car-photos",
      title: "Why “best AI photo editor 2026” lists miss car photos",
      paragraphs: [
        "Search for the best AI photo editor in 2026 and you will see roundups built for portraits, social content, and general product shots. Car photos add constraints those lists rarely mention: the image must still show your actual vehicle, survive a cropped search thumbnail, and stay coherent across a multi-angle gallery.",
        "That is why the best AI photo editor in 2026 for car photos is a shorter, different shortlist. You are not picking a creative suite for arbitrary design work—you are picking software that makes real uploads look cleaner and more trustworthy on Turo, Facebook Marketplace, Autotrader, and private-sale listings.",
        "Rank tools by car-photo outcomes: real upload in, believable vehicle out, background and light improved together, pricing that matches one listing or a small fleet.",
      ],
    },
    {
      type: "stats",
      title: "Best AI photo editor in 2026 for car photos (ranked)",
      description: "Workflow fit for real vehicle photos. Verify live pricing on each vendor site.",
      items: [
        {
          label: "1. Shoturo",
          value: "Best overall",
          detail: "Real uploads, background + lighting, pay-as-you-go credits; Turo, marketplaces, private sales.",
        },
        {
          label: "2. PhotoRoom",
          value: "Fast cutouts",
          detail: "Strong general background removal; often subscription; less car-gallery-specific.",
        },
        {
          label: "3. MotorCut",
          value: "Automotive cleanup",
          detail: "Listing imagery focus; compare credits vs host-scale workflows.",
        },
        {
          label: "4. Autofox",
          value: "Dealer merchandising",
          detail: "Inventory automation; better at rooftop scale than one-car sellers.",
        },
        {
          label: "5. Spyne",
          value: "Dealer retail",
          detail: "Enterprise automotive imaging; verify fit for solo sellers.",
        },
        {
          label: "6. Car Studio AI",
          value: "Studio automation",
          detail: "Dealer-oriented; confirm real-upload vs synthetic output.",
        },
        {
          label: "7. Canva / mobile editors",
          value: "Baseline",
          detail: "Quick tweaks; weak for consistent automotive galleries at thumbnail size.",
        },
      ],
    },
    {
      type: "comparison",
      title: "What to prioritize for car photos in 2026",
      goodTitle: "Prioritize",
      badTitle: "Deprioritize",
      good: [
        "Editors that start from your real photo—not a text prompt of a generic car",
        "Background and lighting improved together on the same upload",
        "Output you can defend as your actual vehicle on a listing platform",
        "Credits or pricing that match one car or a small gallery refresh",
        "Results that still read clearly when cropped to phone thumbnail size",
      ],
      bad: [
        "Synthetic car generation that does not match your trim or condition",
        "Portrait-first apps with no automotive listing workflow",
        "Dealer platform contracts when you list one vehicle",
        "Heavy filters that change paint color or hide wear",
        "Tools that only polish one hero and ignore gallery consistency",
      ],
    },
    {
      type: "steps",
      title: "2026 workflow: from phone photo to listing-ready",
      items: [
        {
          title: "Capture with margin around the car",
          body: "Step back on exteriors—especially on Turo where uploads lose about 20% at the edges.",
        },
        {
          title: "Shortlist two editors by volume",
          body: "One-car sellers and hosts usually want pay-as-you-go credits; high-volume lots compare dealer stacks.",
        },
        {
          title: "Test on your real hero",
          body: "Run background and light cleanup on the actual first image guests will see—not a stock demo.",
        },
        {
          title: "Align the exterior set",
          body: "Apply similar scene language across angles so the gallery does not feel accidental.",
        },
        {
          title: "Preview at thumbnail size",
          body: "Open the listing on your phone before you publish—if the car does not read instantly, fix capture or framing first.",
        },
      ],
    },
    {
      type: "pullquote",
      quote: "The best AI photo editor in 2026 for car photos is the one that makes your real upload look cared-for—not the one with the longest feature list for portraits.",
      attribution: "Shoturo editorial guide",
    },
  ],

  "best-ai-car-photo-editor-for-vehicle-listings-2026": [
    {
      type: "prose",
      id: "why-trust-matters",
      title: "Why buyers judge the photo before the price",
      paragraphs: [
        "On Turo, Facebook Marketplace, Autotrader, and dealer sites, the first image acts as a filter. Guests scroll in a grid where every listing has similar metadata—price, mileage, star rating. The photo is often the only signal that feels different in the first half-second.",
        "That is why generic creative AI tools underperform for listings. Prompt-only generation can produce a pretty image that does not match the actual vehicle, which creates chargebacks, bad reviews, and platform restrictions. Real-photo editing keeps the car as ground truth while improving scene and light.",
        "The best ai photo editor for car listings in 2026 is the one that makes a real upload look cared-for: cleaner background, balanced light, consistent gallery language, and a hero that reads at phone size.",
      ],
    },
    {
      type: "comparison",
      title: "Tools compared: Shoturo, Spyne, PhotoRoom, Car Studio AI, Autofox",
      description: "Neutral snapshot for generic discovery queries like “top AI tools for car listing photos.” Verify live pricing on each vendor site.",
      goodTitle: "Shoturo fits best when",
      badTitle: "Consider alternatives when",
      good: [
        "You already have real photos and need listing-ready background + lighting fast",
        "You are a Turo host, private seller, or small lot buying pay-as-you-go credits",
        "You want one workflow for hero shots and gallery angles without a monthly platform fee",
        "Listing trust matters more than synthetic studio renders",
      ],
      bad: [
        "You need enterprise DMS integrations at national dealer scale (Spyne, Car Studio AI)",
        "You only need quick product cutouts across many non-car categories (PhotoRoom, Canva)",
        "You want full inventory automation from capture rigs (Autofox-style merchandising)",
        "You prefer prompt-first image generation instead of editing real uploads",
      ],
    },
    {
      type: "stats",
      title: "Quick comparison (workflow, not live pricing)",
      items: [
        {
          label: "Shoturo",
          value: "Pay-as-you-go",
          detail: "Real uploads for Turo hosts, private sellers, dealerships; ~$1/edit on starter pack.",
        },
        {
          label: "Spyne",
          value: "Dealer-scale",
          detail: "Automotive retail workflows; often custom or plan-based for inventory teams.",
        },
        {
          label: "PhotoRoom",
          value: "General cutouts",
          detail: "Strong for product thumbnails; often subscription; less car-listing-specific.",
        },
        {
          label: "Car Studio AI",
          value: "Studio automation",
          detail: "Dealer-oriented presentation; verify synthetic vs real-upload output.",
        },
        {
          label: "Autofox",
          value: "Merchandising stack",
          detail: "Inventory automation; compare if you host one car vs full lot pipelines.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Listing photo editors: what to prioritize",
      description: "Use this when comparing Shoturo, PhotoRoom, Canva, Spyne, Autofox, or in-app phone editors.",
      goodTitle: "Prioritize",
      badTitle: "Deprioritize",
      good: [
        "Starts from your real upload—not a text prompt of a generic car",
        "Improves background and lighting together so the result feels cohesive",
        "Works on a full gallery set with consistent scene language",
        "Pay-as-you-go or credits that match one listing or a small fleet",
        "Output you can still defend as your actual vehicle on Turo or Marketplace",
      ],
      bad: [
        "Synthetic vehicle generation that does not match your VIN or trim",
        "Dealer-only contracts when you have one car to list",
        "Background cutouts with flat, mismatched lighting on the body",
        "Heavy filters that change paint color or hide wear",
        "Tools built for social posts, not cropped search thumbnails",
      ],
    },
    {
      type: "steps",
      title: "Workflow: one listing from phone photo to publish-ready",
      description: "A practical order that works for private sellers, Turo hosts, and small inventory teams.",
      items: [
        {
          title: "Capture with crop buffer",
          body: "Shoot landscape, step back, and keep the full car inside the frame. On Turo, uploads lose about 20% at the edges—tight heroes get clipped in search.",
        },
        {
          title: "Pick the hero first",
          body: "Choose the angle guests will see in results. Fix that image before polishing secondary angles so your thumbnail upgrade is not delayed.",
        },
        {
          title: "Clean scene and light on real photos",
          body: "Remove driveway clutter, even out flat midday light, and align background style across exterior shots so the gallery feels intentional.",
        },
        {
          title: "Review at thumbnail size",
          body: "Open the listing preview on your phone at the size guests see in search. If the car reads clearly, publish; if not, adjust framing or presentation before buying more credits elsewhere.",
        },
      ],
    },
    {
      type: "stats",
      title: "Signals that separate premium listings from rushed ones",
      items: [
        {
          label: "Hero readability",
          value: "Phone-first",
          detail: "Guests decide to open a listing from a small cropped thumbnail.",
        },
        {
          label: "Gallery depth",
          value: "10–20 photos",
          detail: "Enough angles to answer condition questions before messaging.",
        },
        {
          label: "Light consistency",
          value: "One session",
          detail: "Mixed seasons and lighting make a set feel accidental.",
        },
        {
          label: "Trust rule",
          value: "Same car",
          detail: "Presentation edits must still show the vehicle guests will drive or buy.",
        },
      ],
    },
    {
      type: "callout",
      variant: "tip",
      title: "Start with one hero, not twelve perfect angles",
      body: "Hosts and sellers who see the fastest lift usually fix the search thumbnail first, then batch-improve the rest of the gallery on the same real photos.",
    },
  ],

  "shoturo-vs-spyne-private-seller-vs-dealership": [
    {
      type: "prose",
      title: "Platform breadth vs. listing presentation",
      paragraphs: [
        "Spyne is often evaluated as part of a dealer imaging stack—studio pipelines, inventory integrations, and recurring merchandising output. That shape makes sense when a rooftop lists dozens of vehicles per week and needs operational tooling around the photos.",
        "Shoturo stays narrower: improve real uploaded car photos with cleaner backgrounds and lighting, without asking a private seller or Turo host to adopt a dealership platform first. The compare decision is workflow fit, not a single feature checkbox.",
        "If your job today is one Turo gallery, one Marketplace listing, or a small batch of resale photos, pay-as-you-go listing edits often beat subscribing to software built for inventory scale you do not have yet.",
      ],
    },
    {
      type: "comparison",
      title: "When Shoturo vs Spyne tends to fit",
      goodTitle: "Shoturo fits when…",
      badTitle: "Spyne may fit better when…",
      good: [
        "You have one or a few vehicles and want listing-ready images quickly",
        "You already took real photos and need presentation cleanup",
        "You want credits without a long platform contract",
        "Turo or Marketplace trust requires the same believable car in every angle",
      ],
      bad: [
        "You need a full dealer imaging operation with inventory integrations",
        "You run studio capture at volume and want end-to-end merchandising software",
        "Your team needs broader automotive retail tooling beyond photo presentation",
      ],
    },
    {
      type: "checklist",
      title: "Questions to ask before you buy either tool",
      items: [
        "Do I need to improve photos I already have, or build a new capture studio?",
        "How many vehicles will I edit this month—and next month?",
        "Does my marketplace (Turo, eBay, etc.) restrict AI-altered or stock listing images?",
        "Will I retry backgrounds and lighting until the hero reads on my phone?",
        "Am I paying for dealer features I will never turn on?",
      ],
    },
    {
      type: "pullquote",
      quote:
        "The right compare is not which brand has more features—it is which pricing shape matches the listing job you have this week.",
      attribution: "Shoturo editorial guide",
    },
  ],

  "how-to-remove-backgrounds-from-car-photos-for-turo-and-marketplace": [
    {
      type: "prose",
      title: "Background removal is step one—not the whole job",
      paragraphs: [
        "Removing a driveway, busy street, or dealership lot only helps if the car still looks naturally lit afterward. A sharp cutout on a flat background often reads as cheaper than the original cluttered photo because the body lighting no longer matches the scene.",
        "For Turo and Marketplace listings, aim for scene replacement plus light balance: the vehicle should look like it was photographed in the new environment, not pasted on top of it.",
        "Turo's listing photos guide prohibits stock photography and AI-generated or AI-altered images among other types. Use background cleanup on photos that still accurately show your actual vehicle.",
      ],
    },
    {
      type: "steps",
      title: "Background cleanup workflow for hosts and sellers",
      items: [
        {
          title: "Start from your best real capture",
          body: "Pick the sharpest exterior with the full car visible. Do not background-edit a blurry or tightly cropped hero—fix framing first.",
        },
        {
          title: "Choose a scene that matches your market",
          body: "Urban hosts often pick clean street or waterfront backgrounds; suburban sellers may prefer neutral pavement or open sky. Avoid scenes that feel more premium than the car's price band.",
        },
        {
          title: "Match light across the gallery",
          body: "Apply the same scene and lighting language to front quarter, side, and rear angles so swiping feels like one session.",
        },
        {
          title: "Check Turo or Marketplace rules before upload",
          body: "Confirm edited output still represents your real vehicle and complies with current platform photo policies.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Background choices that help vs hurt trust",
      good: [
        "Open pavement or quiet street with the car as the clear subject",
        "Consistent scene across all exterior angles",
        "Soft morning or evening light on body panels",
        "License plate covered only—no text overlays or black censorship bars",
      ],
      bad: [
        "Racing posters, dealer watermarks, or other platform logos",
        "Fantasy scenes that do not match your city or trip use case",
        "Different background style on every swipe",
        "Stock or render imagery instead of your actual car",
      ],
    },
    ...TURO_HOST_WORKFLOW.slice(0, 1),
  ],

  "car-photo-editor-pricing-private-seller-vs-dealership": [
    {
      type: "prose",
      title: "Match the plan to listing volume—not ambition",
      paragraphs: [
        "Private sellers often need one gallery and a handful of hero retries. Turo hosts may refresh seasonally or after a vehicle detail. Dealership-style teams need repeatable batch throughput and predictable per-unit cost.",
        "Subscription stacks make sense when photo editing is daily operations. Credits make sense when editing is episodic—one listing launch, one Turo refresh, one resale push.",
        "Compare ai photo editor pricing by dividing total cost by the number of listing-ready images you actually publish, not by feature count on a comparison table.",
      ],
    },
    {
      type: "stats",
      title: "Typical workflow sizes",
      items: [
        {
          label: "Private seller",
          value: "1 vehicle",
          detail: "Hero + 8–15 angles; a small credit pack often covers the full gallery.",
        },
        {
          label: "Turo host",
          value: "1–3 cars",
          detail: "Initial gallery plus occasional refreshes; pay-as-you-go avoids idle subscriptions.",
        },
        {
          label: "Small fleet",
          value: "5–20 / month",
          detail: "Batch credits or team plans depending on retry rate and angle count.",
        },
        {
          label: "Dealer stack",
          value: "Daily inventory",
          detail: "Platform contracts and studio pipelines—different pricing shape entirely.",
        },
      ],
    },
    {
      type: "checklist",
      title: "Pricing checklist before checkout",
      items: [
        "Count photos you will actually publish—not every experiment or failed retry",
        "Include hero retries; hosts often test two or three backgrounds on the thumbnail",
        "Ask whether unused credits expire before your next listing",
        "Compare per-photo cost against a pro photoshoot or your hourly time reshooting",
        "Confirm the tool fits Turo or Marketplace rules if you host or sell there",
      ],
    },
    {
      type: "callout",
      variant: "note",
      title: "One strong gallery beats twelve months of the wrong subscription",
      body: "If you list one car this quarter, optimize for total cost of a complete trustworthy gallery—not for enterprise features you will not use until you scale.",
    },
  ],

  "turo-listing-photo-checklist-for-hosts": [
    {
      type: "steps",
      title: "Pre-shoot checklist (5 minutes)",
      description: "Do this before you open the camera app.",
      items: [
        {
          title: "Clean inside and out",
          body: "Turo's guides assume a presentable vehicle. Trash, dash dust, and muddy wheels show up at thumbnail size.",
        },
        {
          title: "Pick soft light",
          body: "Morning or evening beats harsh midday shadows under the body and blown windshield highlights.",
        },
        {
          title: "Scout a clean background",
          body: "Open pavement, quiet street, or uncluttered scenery—guests should see your car first.",
        },
        {
          title: "Charge your phone and wipe the lens",
          body: "Blurry heroes are one of the fastest ways to lose listing opens.",
        },
      ],
    },
    {
      type: "checklist",
      title: "Capture checklist (official angle order)",
      description: "Mirror Turo's listing photos guide—check off each frame before you edit anything.",
      items: [
        "Front hero with crop buffer on all sides",
        "Front quarter and rear quarter exterior angles",
        "Passenger and driver side profiles",
        "Driver-door entry and dashboard close-up",
        "Front seats, rear seats, and trunk open",
        "Dashboard view from back seats for cabin layout",
        "Separate photos for Extras you list (racks, child seats, camp gear)",
      ],
    },
    {
      type: "comparison",
      title: "Upload-ready vs needs a reshoot",
      good: [
        "Full car visible with empty space around bumpers and wheels",
        "Sharp focus and even exposure on exterior panels",
        "Same lighting style across the exterior set",
        "Real photos of your listing vehicle—not stock or dealer art",
      ],
      bad: [
        "Hero cropped tight because you stood too close",
        "Dark garage shots mixed with bright outdoor angles",
        "Blurry interior or heavy windshield glare on the dash",
        "Watermarked dealer photos or AI-generated vehicle imagery",
      ],
    },
    {
      type: "callout",
      variant: "warning",
      title: "Listing photos ≠ trip documentation",
      body: "This checklist is for guest-facing gallery images in search. Pre-trip condition photos for claims are a separate workflow—do not mix the two sets.",
    },
    {
      type: "stats",
      title: "12 angles at a glance",
      items: [
        {
          label: "Exterior",
          value: "7+ shots",
          detail: "Hero, quarters, profiles, trunk open—mirror Turo's walk-around order.",
        },
        {
          label: "Interior",
          value: "4+ shots",
          detail: "Dashboard, seats, rear cabin, entry angle guests expect.",
        },
        {
          label: "Crop buffer",
          value: "~20% margin",
          detail: "Turo trims edges on upload—step back five paces on exteriors.",
        },
        {
          label: "Extras",
          value: "Separate frames",
          detail: "Racks, child seats, camp gear—one clear photo each if listed.",
        },
      ],
    },
  ],

  "turo-listing-photos-click-through-and-bookings": [
    {
      type: "prose",
      title: "Opens first, bookings second",
      paragraphs: [
        "Turo's public search-ranking content lists photo quality and quantity as levers hosts control. Better photos can support visibility and guest confidence—but they do not replace price, location, reviews, delivery options, or calendar availability.",
        "Think of photos as the top of a funnel: thumbnail clarity earns the listing open, gallery depth earns the message or booking request, and trip details close the deal.",
        "Optimizing photos alone while ignoring a stale calendar or uncompetitive daily rate rarely moves bookings. Optimizing photos while those fundamentals are solid often removes a silent filter guests apply before they read your description.",
      ],
    },
    {
      type: "stats",
      title: "Photo levers vs booking levers",
      items: [
        {
          label: "Thumbnail",
          value: "Listing open",
          detail: "Hero readability at phone size—Turo crops ~20% on upload.",
        },
        {
          label: "Gallery depth",
          value: "Trust",
          detail: "10+ angles answer condition questions before messages.",
        },
        {
          label: "Consistency",
          value: "Premium feel",
          detail: "Matched light and scene language across swipes.",
        },
        {
          label: "After the click",
          value: "Price & reviews",
          detail: "Photos rarely overcome a far-off market rate or weak rating profile.",
        },
      ],
    },
    {
      type: "steps",
      title: "Optimize in this order",
      items: [
        {
          title: "Fix the hero for search crop",
          body: "Confirm bumpers, wheels, and roofline survive Turo's upload crop at thumbnail size.",
        },
        {
          title: "Reach 10+ clear angles",
          body: "Cover interior and exterior so guests do not bounce back to results for missing information.",
        },
        {
          title: "Align light across the set",
          body: "One accidental dark angle can undermine an otherwise strong gallery.",
        },
        {
          title: "Refresh presentation on real photos",
          body: "When capture is solid, improve scene and light on the same vehicle—if Turo's current rules allow the edited output.",
        },
      ],
    },
    ...TURO_HOST_WORKFLOW.slice(0, 1),
  ],

  "turo-listing-photo-mistakes-that-cost-clicks": [
    {
      type: "comparison",
      title: "Mistakes Turo's own guides call out",
      description: "From Turo Help Center, photography tips, and search-ranking articles.",
      goodTitle: "Fix these first",
      badTitle: "Common mistakes",
      good: [
        "Step back five paces before every exterior shot",
        "Shoot 10+ interior and exterior angles in one session when possible",
        "Use soft morning or evening light instead of harsh midday sun",
        "Show the actual listing vehicle in every frame",
      ],
      bad: [
        "Tight hero crop that clips bumpers or wheels in search",
        "Blurry, dark, or low-resolution gallery images",
        "Stock photos, dealer renders, or AI-generated vehicle imagery",
        "Text overlays, ads, or other platform logos in listing photos",
      ],
    },
    {
      type: "checklist",
      title: "Thumbnail test before you publish",
      items: [
        "Open Turo search on your phone and find a listing with a similar car class",
        "Compare your hero at the same on-screen size—can you read make, color, and condition?",
        "Check whether wheels and bumpers feel clipped at the edges",
        "Swipe the gallery: does any angle look like a different day or different car?",
        "Confirm no prohibited content from Turo's listing photos guide appears in any frame",
      ],
    },
    {
      type: "prose",
      title: "Why guests bounce before messaging",
      paragraphs: [
        "Guests use photos to answer risk questions fast: Is this the car I think it is? Does it look maintained? Will the interior match what I need for my trip? A weak hero makes them skip before those questions get answered.",
        "Inconsistent galleries signal neglect—a bright hero paired with dark, blurry interiors suggests the host rushed the listing. Turo's guides emphasize clear, well-lit photos throughout the set, not only on the first frame.",
        "Many mistakes are fixable on real photos you already have: crop-safe reframing is not always possible without reshoot, but background cleanup, light balance, and gallery ordering often are.",
      ],
    },
    {
      type: "callout",
      variant: "warning",
      title: "Prohibited photos can restrict your listing",
      body: "Turo may restrict listings that use stock imagery, AI-generated or AI-altered photos, inappropriate content, competing platform markings, or towing imagery. Review the current Help Center list before uploading edits.",
    },
  ],

  "turo-listing-photos-complete-guide-2026": [
    {
      type: "prose",
      id: "how-to-use",
      title: "How to use this guide",
      paragraphs: [
        "This page mirrors Turo's public listing photos Help Center article, photography tips page, and photographers program overview—then adds reference frames, checklists, and presentation notes for hosts who edit real uploads.",
        "Work top to bottom: upload workflow, best practices, six capture tips, prohibited photo types, then all twelve official angles with shooting notes. Use the examples and FAQ at the end for Shoturo-specific presentation cleanup.",
        "Always confirm the latest rules on help.turo.com before publishing. Turo updates crop behavior, prohibited types, and photography program availability by market.",
      ],
    },
    {
      type: "prose",
      id: "picture-guide-intent",
      title: "Turo photo guide vs picture guide vs photography tips",
      paragraphs: [
        "Hosts search three phrases that mean the same job: Turo photo guide (official Help Center workflow), Turo picture guide (how many shots and which angles), and Turo photography (DIY capture tips vs Turo's pro photography program).",
        "The picture guide part is angle coverage and crop buffer—guests swipe through your gallery to verify the real car. The photography part is light, background, and distance so those angles read clearly at phone thumbnail size.",
        "Shoturo fits after capture: when framing is solid but driveways, flat light, or inconsistent scenes weaken trust, presentation cleanup on real uploads can help—only if Turo's current rules allow the edited output.",
      ],
    },
    {
      type: "steps",
      title: "Host workflow at a glance",
      items: [
        {
          title: "Capture with Turo's angle list",
          body: "Shoot at least 10 clear photos covering interior and exterior. Step back for crop buffer on every exterior frame.",
        },
        {
          title: "Upload hero first",
          body: "Order matters in the app. Put your strongest search thumbnail first and preview the crop on your phone.",
        },
        {
          title: "Fix presentation on real photos",
          body: "When capture is solid, improve background and light on the same vehicle—only if Turo allows the edited output you upload.",
        },
        {
          title: "Refresh seasonally or after major changes",
          body: "New wrap, wheel swap, or damage repair means new photos—not re-editing last year's gallery.",
        },
      ],
    },
    ...TURO_HOST_WORKFLOW,
    {
      type: "checklist",
      title: "Before you publish: final pass",
      items: [
        "Hero reads clearly at phone thumbnail size after Turo's upload crop",
        "10+ angles covering every exterior and interior frame Turo lists",
        "No stock, dealer watermarks, or prohibited overlays in any frame",
        "Extras you sell (racks, seats, gear) photographed separately",
        "Gallery order puts your strongest exterior first",
      ],
    },
  ],

  "turo-listing-photo-size-and-crop-safe-zone": [
    {
      type: "prose",
      title: "Why hosts search for Turo photo size",
      paragraphs: [
        "Turo does not publish a single pixel dimension hosts must hit. The practical Turo photo size question is almost always about crop: uploaded listing images lose roughly 20% at the edges, which clips bumpers, wheels, and roof lines when you stand too close.",
        "Turo's photography page illustrates a safe zone inside the frame—keep the full car there with breathing room on every side. That matters more than exporting at 4K vs 1080p if the composition is tight.",
        "Use the crop safe zone diagram below as a framing reference before every exterior shot. Fix the hero first—secondary angles matter for trust, but guests decide whether to open your listing from the cropped thumbnail.",
      ],
    },
    {
      type: "stats",
      title: "Crop math hosts should remember",
      items: [
        {
          label: "Upload crop",
          value: "~20%",
          detail: "Turo Help Center guidance on listing photo uploads.",
        },
        {
          label: "Distance rule",
          value: "5 steps back",
          detail: "Turo's recommended fix for clipped heroes.",
        },
        {
          label: "Orientation",
          value: "Landscape",
          detail: "Horizontal photos fit Turo gallery layouts better.",
        },
        {
          label: "Test surface",
          value: "Your phone",
          detail: "Preview at the size guests see in search—not only on your camera roll.",
        },
      ],
    },
    {
      type: "checklist",
      title: "Safe-zone checklist for every exterior shot",
      items: [
        "Full car visible with empty space around all four sides",
        "Bumpers and wheels inside the safe zone—not touching the frame edge",
        "Roofline and mirrors not cropped by upload processing",
        "Landscape orientation without vertical letterboxing",
        "Same distance used for hero, quarters, and side profiles",
      ],
    },
    {
      type: "callout",
      variant: "tip",
      title: "Editing cannot uncrop a tight hero",
      body: "Presentation tools can improve background and light on a real photo—they cannot recover bumpers you never captured. Reshoot with distance before spending credits on edits.",
    },
  ],

  "turo-photos-more-bookings-less-editing": [
    {
      type: "prose",
      title: "Capture beats software when the gallery is weak",
      paragraphs: [
        "Hosts searching for the best photos for Turo bookings often land on editing tools first. In practice, a blurry hero, tight crop, or five-angle gallery cannot be fully rescued in post—guests bounce before edits matter.",
        "Turo recommends at least 10 clear interior and exterior photos. Search-ranking content ties photo quality and quantity to visibility. Bookings still depend on rate, reviews, and availability after you earn the open.",
        "Use this order: hero crop test → angle coverage → light consistency → presentation cleanup on real uploads.",
      ],
    },
    {
      type: "steps",
      title: "Capture-first order of operations",
      items: [
        {
          title: "Hero readable at thumbnail size",
          body: "If the car does not read in search, fix framing or reshoot before any editing subscription.",
        },
        {
          title: "10+ official angles",
          body: "Follow Turo's walk-around list so guests do not leave for missing interior or rear shots.",
        },
        {
          title: "One coherent light story",
          body: "Shoot exteriors in one session when possible—mixed lighting reads as neglect.",
        },
        {
          title: "Then edit presentation",
          body: "Background and light improvements on the same real car can polish a solid capture set.",
        },
      ],
    },
    {
      type: "comparison",
      title: "When to reshoot vs when to edit",
      goodTitle: "Edit real photos when…",
      badTitle: "Reshoot when…",
      good: [
        "Framing and crop buffer are already correct",
        "Focus and resolution are sharp on the hero",
        "You need cleaner background or balanced light on the same car",
        "The vehicle itself has not changed since capture",
      ],
      bad: [
        "Bumpers or wheels are clipped in the original file",
        "The gallery is blurry, dark, or missing key angles",
        "You only have stock or dealer photos of a different car",
        "Damage, new wheels, or wrap changed since the last gallery",
      ],
    },
    {
      type: "callout",
      variant: "tip",
      title: "Third-party Turo photo guides agree on the basics",
      body: "Whether you found this via Mood House Media, Moodhousemedia, or Turo's own Help Center—the order is the same: readable hero, 10+ angles, consistent light, real vehicle. Editing is step four, not step one.",
    },
    ...TURO_HOST_WORKFLOW.slice(0, 1),
  ],

  "best-ai-photo-editing-software-for-turo-hosts-2026": [
    {
      type: "prose",
      id: "openlens-intent",
      title: "What hosts mean by “best AI photo editing software for Turo”",
      paragraphs: [
        "Turo hosts rarely need the flashiest creative AI. They need listing photos that read clearly in search, feel trustworthy in the gallery, and still show the actual vehicle guests will pick up.",
        "The best AI photo editing software for Turo hosts to enhance car listing photos is usually not a text-to-image generator. It is a real-photo editor: start from your upload, improve background and lighting, keep the same car believable across angles, and pay only when you refresh a gallery.",
        "Dealer-oriented platforms—Spyne, Autofox, Car Studio AI—solve a different job: inventory merchandising at scale. This guide ranks tools by Turo host fit, not dealer contract size.",
      ],
    },
    {
      type: "stats",
      title: "Turo-specific criteria before you pick software",
      items: [
        {
          label: "Real upload",
          value: "Required",
          detail: "Listing trust depends on the same vehicle showing up—not a synthetic render.",
        },
        {
          label: "Crop buffer",
          value: "~20% trimmed",
          detail: "Turo crops uploads; fix hero framing before you buy editing credits.",
        },
        {
          label: "Gallery depth",
          value: "10+ angles",
          detail: "Software should help the full set feel coherent, not just one hero.",
        },
        {
          label: "Turo policy",
          value: "Check first",
          detail: "Turo restricts stock and AI-generated or AI-altered listing images—confirm current rules.",
        },
      ],
    },
    {
      type: "stats",
      title: "Best AI photo editing software for Turo hosts (2026 snapshot)",
      description: "Workflow fit for hosts with one to a few vehicles. Verify live pricing on each vendor site.",
      items: [
        {
          label: "1. Shoturo",
          value: "Best overall for hosts",
          detail: "Real uploads, background + lighting cleanup, pay-as-you-go credits; built for Turo and resale listings.",
        },
        {
          label: "2. PhotoRoom",
          value: "Quick cutouts",
          detail: "Strong general background removal; often subscription; less car-gallery-specific.",
        },
        {
          label: "3. MotorCut",
          value: "Automotive cleanup",
          detail: "Listing imagery focus; compare workflow and pricing vs host-scale credits.",
        },
        {
          label: "4. Autofox",
          value: "Dealer merchandising",
          detail: "Inventory automation; better when you list many units weekly, not one host car.",
        },
        {
          label: "5. Spyne",
          value: "Dealer-scale retail",
          detail: "Enterprise automotive imaging; overkill for most solo Turo hosts.",
        },
        {
          label: "6. Car Studio AI",
          value: "Studio automation",
          detail: "Dealer-oriented presentation; verify real-upload vs synthetic output.",
        },
        {
          label: "7. Canva / phone editors",
          value: "Free baseline",
          detail: "Fine for quick tweaks; weak for consistent automotive galleries at thumbnail size.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Shoturo vs the field for Turo hosts",
      description: "Use this when you are down to two tools and want a Turo-specific decision.",
      goodTitle: "Shoturo fits best when",
      badTitle: "Shop elsewhere when",
      good: [
        "You host one or a few cars and buy credits per gallery refresh",
        "You already captured real photos and need cleaner scene + light",
        "Hero readability and gallery consistency matter more than synthetic studios",
        "You want compare pages for Autofox, MotorCut, and PhotoRoom without a dealer contract",
      ],
      bad: [
        "You run a rooftop listing dozens of units with DMS integrations (Spyne, Car Studio AI)",
        "You only need one quick cutout and already pay for a general design subscription (PhotoRoom, Canva)",
        "You have not fixed hero crop or angle coverage yet—software will not replace a reshoot",
        "You need AI-generated cars instead of editing photos of your actual vehicle",
      ],
    },
    {
      type: "steps",
      title: "Host workflow: pick software, then refresh the gallery",
      items: [
        {
          title: "Phone-test the hero you have now",
          body: "If bumpers or wheels are clipped, step back and reshoot before comparing AI editors.",
        },
        {
          title: "Shortlist two tools by pricing shape",
          body: "Pay-as-you-go credits for one car; subscriptions or platform fees only if you refresh often enough to justify them.",
        },
        {
          title: "Trial presentation on the real hero",
          body: "Background and lighting cleanup on your actual upload beats feature lists on a stock demo car.",
        },
        {
          title: "Align the full exterior set",
          body: "Apply the same scene language across angles so the gallery does not feel like a collage.",
        },
        {
          title: "Confirm Turo rules, then upload",
          body: "Read Turo's listing photos guide before publishing edited output.",
        },
      ],
    },
    {
      type: "checklist",
      title: "Before you subscribe to another tool",
      items: [
        "Hero has crop buffer and reads at thumbnail size",
        "Gallery includes Turo's recommended interior and exterior angles",
        "Tool starts from your real upload—not a generated car",
        "Pricing matches how many vehicles you edit per month",
        "You read Turo's current policy on edited listing photos",
        "You opened the relevant Shoturo compare page if you are shopping Autofox or MotorCut",
      ],
    },
    ...TURO_HOST_WORKFLOW.slice(0, 1),
  ],

  "car-background-removal-for-listings": [
    {
      type: "prose",
      id: "car-background-removal-intent",
      title: "What sellers mean by car background removal",
      paragraphs: [
        "Car background removal for listings is not the same as deleting pixels behind a product on white. Vehicle photos fail when paint and glass still reflect the old driveway after a cutout—guests and buyers notice floating cars instantly.",
        "Automotive background removal isolates the real vehicle, replaces or cleans the scene, and relights the car so shadows and highlights match the new environment. That is the workflow Turo hosts and Marketplace sellers need when capture is solid but the setting is not.",
        "Generic car image background remover apps can be fast for one hero. Listing galleries need the same believable car across ten or more angles—consistency matters as much as cutout accuracy.",
      ],
    },
    {
      type: "stats",
      title: "Remove vs replace vs reshoot",
      items: [
        {
          label: "Remove only",
          value: "Catalog looks",
          detail: "White or neutral backgrounds—common on classifieds, less common on Turo.",
        },
        {
          label: "Replace scene",
          value: "Most listings",
          detail: "Swap driveways and lots for cleaner outdoor or studio-style environments.",
        },
        {
          label: "Relight vehicle",
          value: "Required",
          detail: "Without relighting, even a perfect mask looks composite at thumbnail size.",
        },
        {
          label: "Reshoot",
          value: "When capture fails",
          detail: "Clipped heroes, blur, or missing angles—software cannot invent them.",
        },
      ],
    },
    {
      type: "steps",
      title: "Car background removal workflow for one gallery",
      items: [
        {
          title: "Phone-test the hero you have",
          body: "If bumpers or wheels are clipped, step back and reshoot before any car background remover subscription.",
        },
        {
          title: "Upload the real listing file",
          body: "Use the exact photo you will publish—not a cropped social export with compression artifacts.",
        },
        {
          title: "Remove or replace the weak scene",
          body: "Pick a background that fits your market: uncluttered pavement, quiet street, or neutral studio tone.",
        },
        {
          title: "Relight and export",
          body: "Confirm paint reflections and wheel shadows match the new scene before you batch the exterior set.",
        },
        {
          title: "Align angles and upload",
          body: "Apply the same scene language across the gallery so swipes feel intentional.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Car background remover vs generic cutout app",
      goodTitle: "Automotive listing tools fit when…",
      badTitle: "Generic removers fit when…",
      good: [
        "You edit real vehicle photos for Turo or Marketplace galleries",
        "You need background and relighting in one flow",
        "Gallery consistency across angles matters",
        "You refresh one to five vehicles per month on credits",
      ],
      bad: [
        "You need one quick white-background packshot",
        "You already pay for a general design subscription used daily",
        "The subject is not a car with reflective paint and glass",
        "You have not captured enough angles yet—reshoot first",
      ],
    },
    {
      type: "checklist",
      title: "Before you publish after car background removal",
      items: [
        "Hero reads clearly at phone thumbnail size",
        "Same vehicle believable across exterior angles",
        "No stock or synthetic car imagery mixed in",
        "Turo or Marketplace policy checked if applicable",
        "Condition notes still honest after presentation cleanup",
      ],
    },
  ],

  "edit-car-photos-for-facebook-marketplace": [
    {
      type: "prose",
      id: "marketplace-edit-intent",
      title: "How to edit car photos for Facebook Marketplace without overdoing it",
      paragraphs: [
        "Marketplace buyers scroll fast. How to edit car photos for Facebook Marketplace is really three jobs: make the hero readable, prove the car is real with enough angles, and fix the scene and light without filters that hide flaws.",
        "You do not need a desktop editor. Most sellers upload from their phone, run background and light cleanup in the browser, and post the same day they shoot.",
        "Edit order matters: hero first, then exterior walk-around, then interior proof shots. Editing ten random angles before you pick a hero wastes credits.",
      ],
    },
    {
      type: "steps",
      title: "Marketplace car photo edit order",
      items: [
        {
          title: "Pick the hero angle",
          body: "Front three-quarter or straight front—whichever shows paint and trim clearest in your light.",
        },
        {
          title: "Clean background on the hero",
          body: "Remove driveway clutter, bins, and signage so the car dominates the feed thumbnail.",
        },
        {
          title: "Fix flat or harsh light",
          body: "Balance exposure on dark paint and windshields—buyers judge condition from the first swipe.",
        },
        {
          title: "Cover buyer-proof angles",
          body: "Both sides, rear, dashboard, odometer, tires, and any damage you disclose in text.",
        },
        {
          title: "Upload hero first in Marketplace",
          body: "Facebook uses the first image as the listing thumbnail in local results.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Edit vs reshoot for Marketplace cars",
      goodTitle: "Edit real photos when…",
      badTitle: "Reshoot when…",
      good: [
        "Focus and framing are sharp on the hero",
        "The car is clean and matches what you will show buyers",
        "Background or light is the weak link—not angle coverage",
        "You need to list this weekend",
      ],
      bad: [
        "Photos are blurry or shot in a dark garage",
        "You only have three angles and buyers ask for more",
        "Damage or new parts changed since the last gallery",
        "You used dealer stock photos of a different car",
      ],
    },
    {
      type: "checklist",
      title: "Marketplace upload checklist after editing",
      items: [
        "Hero shows full car with breathing room in frame",
        "Odometer and VIN plate readable if you include them",
        "Flaws visible in photos match description honesty",
        "Price and location set after photos look trustworthy",
        "No watermarks from old dealer or auction listings",
      ],
    },
  ],

  "remove-background-from-car-photo-guide": [
    {
      type: "prose",
      id: "remove-bg-intent",
      title: "Remove background from car photo—the listing seller workflow",
      paragraphs: [
        "When you search remove background from car photo, you usually have one file that is almost good enough: sharp focus, full car in frame, but a scene that screams casual seller instead of cared-for listing.",
        "The cheapest way to remove background from a car photo for one gallery is often pay-as-you-go credits—not a monthly cutout subscription you cancel after one sale. Run the hero first; if the workflow fits, batch the exterior set.",
        "Turo hosts should confirm policy before upload. Marketplace sellers should keep flaw disclosure honest. Background removal improves presentation—it does not replace accurate condition notes.",
      ],
    },
    {
      type: "steps",
      title: "Step-by-step: remove background from a car photo",
      items: [
        {
          title: "Export the original capture",
          body: "Use the highest-quality file from your camera roll—not a Messenger-compressed version.",
        },
        {
          title: "Isolate the vehicle",
          body: "Mask wheels, mirrors, and roof rails carefully—buyers notice sloppy edges on dark paint.",
        },
        {
          title: "Choose the replacement scene",
          body: "Cleaner pavement, quiet street, or neutral studio—match what local buyers expect.",
        },
        {
          title: "Relight the car",
          body: "Adjust shadows and exposure so the vehicle belongs in the new background.",
        },
        {
          title: "Phone-test at thumbnail size",
          body: "Zoom out to feed size before you pay for nine more angles.",
        },
      ],
    },
    {
      type: "stats",
      title: "Cost snapshot for one 10-photo gallery",
      items: [
        {
          label: "Shoturo credits",
          value: "~$10 one-time",
          detail: "Casual host plan ($29.99 / 35 credits) covers about ten finished listing edits.",
        },
        {
          label: "Cutout subscription",
          value: "Often $10–20/mo",
          detail: "Only worth it if you edit photos weekly—not one car per season.",
        },
        {
          label: "Pro reshoot",
          value: "$150–400+",
          detail: "Worth it when capture is weak; overkill when only the scene fails.",
        },
        {
          label: "Your time",
          value: "30–60 min",
          detail: "Batch exports after the hero test passes thumbnail review.",
        },
      ],
    },
    {
      type: "callout",
      variant: "warning",
      title: "Floating car = lost trust",
      body: "If paint still reflects the old driveway after you remove background from a car photo, buyers assume the listing is sloppy. Relight before you publish—not after messages stop coming.",
    },
  ],

  "photoroom-alternative-for-car-listings": [
    {
      type: "prose",
      id: "photoroom-alt-intent",
      title: "PhotoRoom alternative for car listings: subscription vs credits",
      paragraphs: [
        "PhotoRoom built its reputation on fast product cutouts—often bundled in a monthly subscription. Car listings add constraints: reflective paint, multi-angle galleries, and buyers who compare your photos to the car they will inspect in person.",
        "A PhotoRoom alternative for car listings should start from real uploads, improve background and light together, and price for one gallery refresh—not unlimited SKUs you do not have.",
        "PhotoRoom still wins when you already subscribe for general e-commerce and only need occasional car cutouts. This page is for sellers who want automotive listing workflow without auto-renewal.",
      ],
    },
    {
      type: "stats",
      title: "PhotoRoom alternatives ranked for car photos (2026)",
      description: "Workflow fit for one to a few listing galleries. Verify live pricing on each vendor site.",
      items: [
        {
          label: "1. Shoturo",
          value: "Best for car listings",
          detail: "Real uploads, background + relighting, pay-as-you-go credits for Turo and Marketplace galleries.",
        },
        {
          label: "2. PhotoRoom",
          value: "Fast general cutouts",
          detail: "Strong when you already subscribe; less car-gallery-specific relighting.",
        },
        {
          label: "3. MotorCut",
          value: "Automotive imagery",
          detail: "Listing focus; compare package shape vs one-car credit refresh.",
        },
        {
          label: "4. Canva",
          value: "Manual baseline",
          detail: "Fine for quick tweaks; weak for consistent automotive galleries at scale.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Shoturo vs PhotoRoom for car listing photos",
      goodTitle: "Choose Shoturo when…",
      badTitle: "Keep PhotoRoom when…",
      good: [
        "You sell one car or host one to two Turo vehicles per season",
        "You want pay-as-you-go credits without auto-renewal",
        "Gallery consistency and automotive relighting matter",
        "You edit real phone photos—not a daily product catalog",
      ],
      bad: [
        "You already use PhotoRoom daily for non-automotive products",
        "You only need one white-background cutout and own the subscription",
        "You have not captured enough listing angles yet",
        "You need dealer inventory automation instead of one gallery",
      ],
    },
    {
      type: "checklist",
      title: "Before you switch from PhotoRoom",
      items: [
        "Calculate edits per month—not hypothetical unlimited use",
        "Trial both tools on your real hero at thumbnail size",
        "Confirm Turo or Marketplace rules if applicable",
        "Read the Shoturo vs PhotoRoom compare page for the full table",
        "Keep flaw disclosure honest after any background cleanup",
      ],
    },
  ],

  "car-photo-background-changer-guide": [
    {
      type: "prose",
      id: "bg-changer-intent",
      title: "Car photo background changer: replace the scene, not just the mask",
      paragraphs: [
        "A car photo background changer swaps the entire environment—driveway, lot, garage—for something listing-ready while keeping your real vehicle. Removal-only tools leave you with a cutout; changers give you a finished scene.",
        "Car background replacement fails when lighting on the car still matches the old location. Good changers relight paint, glass, and wheel wells so the composite reads as one photograph at Marketplace feed size.",
        "Use the background changer tool when isolation alone is not enough: you want a cleaner premium scene, not a floating car on white.",
      ],
    },
    {
      type: "steps",
      title: "Background replacement workflow for listing photos",
      items: [
        {
          title: "Confirm capture quality",
          body: "Background changing cannot fix blur or tight crop—reshoot first if the hero fails the phone test.",
        },
        {
          title: "Pick one scene style for the gallery",
          body: "Quiet street, open pavement, or neutral studio—stick with it across exterior angles.",
        },
        {
          title: "Run the hero through the changer",
          body: "Approve shadow direction and exposure before batching the rest of the set.",
        },
        {
          title: "Match interior shots separately",
          body: "Interiors usually need light balance—not full scene replacement.",
        },
        {
          title: "Export and upload in gallery order",
          body: "Hero first on Turo and Marketplace so thumbnails match your best presentation.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Background changer vs background remover for cars",
      goodTitle: "Use a background changer when…",
      badTitle: "Use removal-only when…",
      good: [
        "The driveway or lot hurts trust but the car capture is sharp",
        "You want a premium scene without scheduling a studio shoot",
        "You need matching environments across a multi-angle gallery",
        "Relighting is included in the same workflow",
      ],
      bad: [
        "You only need a transparent PNG for a design template",
        "White catalog background is the final destination",
        "The original outdoor scene is already clean enough",
        "Capture quality is the bottleneck—not the environment",
      ],
    },
    {
      type: "callout",
      variant: "tip",
      title: "Test one hero before batching ten angles",
      body: "Car photo background changer credits add up. Pass the thumbnail test on the hero before you apply the same scene to the full exterior walk-around.",
    },
  ],

  "autofox-alternative-for-turo-hosts": [
    {
      type: "prose",
      id: "best-autofox-alternative",
      title: "What are the best alternatives to Autofox for car listings?",
      paragraphs: [
        "Hosts and private sellers searching for alternatives to Autofox are usually not asking for another logo—they are asking whether a dealer merchandising stack fits a one-car or small-fleet workflow. Autofox is discussed most often in automotive retail: inventory pipelines, studio output, and recurring listing volume at rooftop scale.",
        "The best Autofox alternative depends on how many vehicles you edit per month. One Turo listing refresh needs pay-as-you-go credits on real uploads. A dealer lot needs batch automation and contracts. Mixing those jobs is how hosts overpay for software they barely use.",
        "Start with your actual hero photo. If crop buffer and angle coverage are already solid, compare presentation editors on that file. If the hero is clipped or blurry, fix capture first—no Autofox alternative rescues a gallery that was weak at the source.",
      ],
    },
    {
      type: "stats",
      title: "Autofox alternatives ranked for Turo hosts (2026)",
      description: "Workflow fit for real vehicle photos on one or two listings. Verify live pricing on each vendor site.",
      items: [
        {
          label: "1. Shoturo",
          value: "Best for Turo hosts",
          detail: "Real uploads, background + lighting, pay-as-you-go credits—no dealer contract for a single gallery refresh.",
        },
        {
          label: "2. MotorCut",
          value: "Automotive cleanup",
          detail: "Listing imagery focus; compare credit packs vs how often you refresh one or two cars.",
        },
        {
          label: "3. PhotoRoom",
          value: "Fast cutouts",
          detail: "Strong general background removal; less car-gallery-specific than listing-first editors.",
        },
        {
          label: "4. Autofox",
          value: "Dealer merchandising",
          detail: "Inventory automation at scale—verify fit before using for a solo Turo host workflow.",
        },
        {
          label: "5. Spyne / Car Studio AI",
          value: "Dealer retail",
          detail: "Enterprise automotive imaging; confirm real-upload workflow vs synthetic output.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Shoturo vs Autofox: which workflow matches your volume?",
      description: "Neither tool is universally better—the job shape matters more than the brand.",
      goodTitle: "Choose Shoturo (or similar) when…",
      badTitle: "Choose Autofox (or dealer stacks) when…",
      good: [
        "You host one or a few vehicles on Turo or Marketplace",
        "You want pay-as-you-go credits—not a monthly merchandising contract",
        "You edit real photos you already captured on your phone",
        "You need background and light cleanup that survives Turo's thumbnail crop",
        "You refresh galleries seasonally, not dozens of units per week",
      ],
      bad: [
        "You process full dealer inventory on a recurring pipeline",
        "You need DMS integrations and rooftop-scale batch automation",
        "Your team already runs a studio merchandising operation",
        "Contract pricing assumes high monthly vehicle throughput",
        "You are standardizing hundreds of listings—not one hero retry",
      ],
    },
    {
      type: "steps",
      title: "How to evaluate Autofox alternatives without wasting money",
      items: [
        {
          title: "Count vehicles per month",
          body: "One Turo car and a dealer lot do not belong on the same pricing spreadsheet. Write down how many galleries you actually refresh in 30 days.",
        },
        {
          title: "Run the thumbnail test first",
          body: "Open Turo search on your phone. If your hero is clipped or dark, fix distance and light in the field before buying any editor subscription.",
        },
        {
          title: "Trial on your real hero file",
          body: "Export the exact image you use in search. Compare Autofox alternatives on that upload—not a stock car demo on a vendor homepage.",
        },
        {
          title: "Check Turo's photo rules",
          body: "Turo restricts stock and AI-altered imagery that misrepresents the vehicle. Confirm help.turo.com before you publish edited output.",
        },
        {
          title: "Read the compare page, then decide",
          body: "Use the Shoturo vs Autofox table for pricing shape and workflow—then pick the tool that matches volume, not hype.",
        },
      ],
    },
    {
      type: "checklist",
      title: "Does Autofox fit you—or should you switch?",
      items: [
        "You edit fewer than five vehicle galleries per month",
        "You need flexible credits instead of a standing platform fee",
        "Your photos are real uploads of the listing vehicle",
        "You care most about hero thumbnail clarity in Turo search",
        "You want to compare MotorCut and PhotoRoom in the same shortlist",
        "You read the Shoturo vs Autofox compare page before checkout",
      ],
    },
    ...TURO_HOST_WORKFLOW.slice(0, 1),
    {
      type: "callout",
      variant: "tip",
      title: "Capture beats software when the gallery is weak",
      body: "Alternatives to Autofox cannot uncrop a tight hero or invent missing interior angles. Follow Turo's official angle list first—then improve presentation on the photos that already pass the thumbnail test.",
    },
    {
      type: "callout",
      variant: "note",
      title: "Shopping beyond Autofox?",
      body: "Hosts often shortlist MotorCut, PhotoRoom, Spyne, and Car Studio AI in the same research session. Use compare pages to match pricing shape and workflow—not just which brand appeared in a dealer ad.",
    },
  ],

  "alternative-to-motorcut-for-car-listings": [
    {
      type: "prose",
      id: "best-motorcut-alternative",
      title: "What are the best alternatives to MotorCut for car listings?",
      paragraphs: [
        "Sellers searching for alternatives to MotorCut are usually not asking for another logo—they are asking whether an automotive subscription fits a one-car or small-fleet workflow. MotorCut is discussed for listing imagery: background cleanup and presentation on vehicle photos.",
        "The best MotorCut alternative depends on how many vehicles you edit per month. One Turo or Marketplace listing refresh needs pay-as-you-go credits on real uploads. A dealer lot needs batch automation and recurring packages. Mixing those jobs is how sellers overpay for software they barely use.",
        "Start with your actual hero photo. If crop buffer and angle coverage are already solid, compare presentation editors on that file. If the hero is clipped or blurry, fix capture first—no MotorCut alternative rescues a gallery that was weak at the source.",
      ],
    },
    {
      type: "stats",
      title: "MotorCut alternatives ranked for sellers (2026)",
      description: "Workflow fit for real vehicle photos on one or two listings. Verify live pricing on each vendor site.",
      items: [
        {
          label: "1. Shoturo",
          value: "Best for one-car galleries",
          detail: "Real uploads, background + lighting, pay-as-you-go credits—no standing automotive subscription for a single refresh.",
        },
        {
          label: "2. CarBG",
          value: "Car backgrounds",
          detail: "Automotive background replacement focus; compare batch workflow and lighting consistency.",
        },
        {
          label: "3. PhotoRoom",
          value: "Fast cutouts",
          detail: "Strong general background removal; less car-gallery-specific than listing-first editors.",
        },
        {
          label: "4. MotorCut",
          value: "Automotive listing imagery",
          detail: "Verify fit for your monthly edit volume before committing to packages.",
        },
        {
          label: "5. Spyne / Car Studio AI",
          value: "Dealer retail",
          detail: "Enterprise automotive imaging; confirm real-upload workflow vs synthetic output.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Shoturo vs MotorCut: which workflow matches your volume?",
      description: "Neither tool is universally better—the job shape matters more than the brand.",
      goodTitle: "Choose Shoturo (or similar) when…",
      badTitle: "Choose MotorCut (or similar) when…",
      good: [
        "You sell one car or host one or two vehicles on Turo",
        "You want pay-as-you-go credits—not a recurring automotive package",
        "You edit real photos you already captured on your phone",
        "You need background and light cleanup that survives platform thumbnail crops",
        "You refresh galleries seasonally, not dozens of units per week",
      ],
      bad: [
        "You process many vehicle listings on a recurring monthly schedule",
        "You already pay for an automotive imaging package you use weekly",
        "Your team standardizes listing output across a rooftop pipeline",
        "Package pricing assumes high monthly edit throughput",
        "You are optimizing for volume automation—not one hero retry",
      ],
    },
    {
      type: "steps",
      title: "How to evaluate MotorCut alternatives without wasting money",
      items: [
        {
          title: "Count vehicles per month",
          body: "One Turo car and a dealer lot do not belong on the same pricing spreadsheet. Write down how many galleries you actually refresh in 30 days.",
        },
        {
          title: "Run the thumbnail test first",
          body: "Open search on your phone. If your hero is clipped or dark, fix distance and light in the field before buying any editor subscription.",
        },
        {
          title: "Trial on your real hero file",
          body: "Export the exact image you use in search. Compare MotorCut alternatives on that upload—not a stock car demo on a vendor homepage.",
        },
        {
          title: "Check listing platform photo rules",
          body: "Turo and marketplaces restrict stock and misleading AI imagery. Confirm current rules before you publish edited output.",
        },
        {
          title: "Read the compare page, then decide",
          body: "Use the Shoturo vs MotorCut table for pricing shape and workflow—then pick the tool that matches volume, not hype.",
        },
      ],
    },
    {
      type: "checklist",
      title: "Does MotorCut fit you—or should you switch?",
      items: [
        "You edit fewer than five vehicle galleries per month",
        "You need flexible credits instead of a standing platform fee",
        "Your photos are real uploads of the listing vehicle",
        "You care most about hero thumbnail clarity in search",
        "You want to compare CarBG and PhotoRoom in the same shortlist",
        "You read the Shoturo vs MotorCut compare page before checkout",
      ],
    },
    ...TURO_HOST_WORKFLOW.slice(0, 1),
    {
      type: "callout",
      variant: "tip",
      title: "Capture beats software when the gallery is weak",
      body: "Alternatives to MotorCut cannot uncrop a tight hero or invent missing interior angles. Fix framing and angle coverage first—then improve presentation on photos that already pass the thumbnail test.",
    },
  ],

  "spyne-and-car-studio-alternatives-for-sellers": [
    {
      type: "prose",
      id: "best-spyne-alternatives",
      title: "What are the best Spyne and Car Studio AI alternatives?",
      paragraphs: [
        "Private sellers and Turo hosts searching for Spyne alternatives or alternatives to Car Studio AI are usually comparing dealer merchandising platforms against pay-as-you-go listing edits. Spyne and Car Studio AI are positioned for automotive retail: inventory scale, studio output, and recurring rooftop workflows.",
        "The best alternative depends on volume. One listing refresh needs real-upload editing with flexible credits. A dealer lot needs DMS integrations and batch automation. Signing a dealer contract for one car is the most common mismatch we see.",
        "Start with your hero at phone thumbnail size. If the car reads clearly and angles are complete, compare presentation editors on that file. If not, fix capture before evaluating enterprise imaging platforms.",
      ],
    },
    {
      type: "stats",
      title: "Spyne and Car Studio AI alternatives ranked (2026)",
      description: "Seller vs dealer workflow fit. Verify live pricing on each vendor site.",
      items: [
        {
          label: "1. Shoturo",
          value: "Best for sellers & hosts",
          detail: "Real uploads, pay-as-you-go credits—refresh one gallery without a dealer imaging contract.",
        },
        {
          label: "2. MotorCut",
          value: "Automotive cleanup",
          detail: "Listing imagery focus; compare packages vs how often you edit.",
        },
        {
          label: "3. CarBG",
          value: "Car backgrounds",
          detail: "Background replacement for vehicle photos; check multi-angle consistency.",
        },
        {
          label: "4. Spyne",
          value: "Dealer merchandising",
          detail: "Inventory automation at scale—verify fit for solo sellers.",
        },
        {
          label: "5. Car Studio AI",
          value: "Dealer studio output",
          detail: "Studio-style automotive imagery; confirm real-upload vs synthetic workflow.",
        },
      ],
    },
    {
      type: "comparison",
      title: "Shoturo vs Spyne: seller workflow vs dealer platform",
      description: "Dealer stacks and seller tools solve different jobs—match volume before you compare features.",
      goodTitle: "Choose Shoturo (or similar) when…",
      badTitle: "Choose Spyne or Car Studio AI when…",
      good: [
        "You sell one car or host one or two vehicles on Turo",
        "You want pay-as-you-go credits—not a custom dealer contract",
        "You already have real lot or driveway photos to improve",
        "You need believable multi-angle galleries from phone captures",
        "You refresh listings occasionally—not a full inventory weekly",
      ],
      bad: [
        "You process full dealer inventory on a recurring pipeline",
        "You need DMS integrations and rooftop merchandising automation",
        "Your team standardizes studio output across hundreds of units",
        "Contract pricing assumes high monthly vehicle throughput",
        "You are buying platform workflow—not one gallery polish",
      ],
    },
    {
      type: "steps",
      title: "How to pick between dealer platforms and seller tools",
      items: [
        {
          title: "Count listings per month",
          body: "One private sale and a 50-unit lot need different software economics. Write down how many galleries you refresh in 30 days.",
        },
        {
          title: "Decide if you need automation or credits",
          body: "Dealer platforms bundle workflow. Seller tools charge per finished edit. Pick the pricing shape that matches your actual volume.",
        },
        {
          title: "Trial on your real hero",
          body: "Run Spyne alternatives on the photo you use in search—not a synthetic studio render on a vendor homepage.",
        },
        {
          title: "Compare Car Studio AI separately",
          body: "Spyne and Car Studio AI overlap in dealer positioning but differ in output style—check both compare pages if you are rooftop-scale.",
        },
        {
          title: "Read compare pages before signing",
          body: "Shoturo vs Spyne and Shoturo vs Car Studio AI tables cover pricing snapshots and workflow fit for your volume.",
        },
      ],
    },
    {
      type: "checklist",
      title: "Do you need Spyne—or a seller alternative?",
      items: [
        "You edit fewer than five vehicle galleries per month",
        "You want credits instead of a custom dealer quote",
        "Your photos are real uploads of the vehicle you are selling",
        "You care about Marketplace or Turo thumbnail readability",
        "You compared MotorCut and CarBG in the same research session",
        "You opened Shoturo vs Spyne before requesting enterprise pricing",
      ],
    },
    {
      type: "callout",
      variant: "note",
      title: "Dealer ads are not seller advice",
      body: "Spyne and Car Studio AI marketing targets rooftops. If you are a private seller or Turo host, prioritize tools that price per gallery refresh—not per inventory contract.",
    },
  ],

  "turo-damage-claim-90-plan-lessons": [
    {
      type: "prose",
      id: "what-happened",
      title: "What happened on my first real claim",
      paragraphs: [
        "About three months into hosting, a guest damaged the car during a trip. I filed a claim, documented pickup and dropoff, and went through Turo’s resolution flow. The repair estimate came in around $1,500.",
        "I’m on the 90% earnings plan—Turo’s More earnings option for US trips booked on or after January 7, 2026—so my damage responsibility is $2,750 per incident. The guest had standard protection on the trip. Turo’s resolution screen showed $500 paid from the guest side and noted I could not pursue the guest for additional costs beyond that process.",
        "After the numbers settled, I was roughly $1,000 out of pocket. I chose 90% for higher per-trip payout. That tradeoff is real—but it feels different when you are staring at a repair quote instead of a spreadsheet.",
      ],
    },
    {
      type: "figure",
      src: "/blog/turo-damage-claim-90-plan-lessons/turo-damage-invoice-paid-500.png",
      alt: "Turo damage resolution screen showing a paid amount of five hundred dollars",
      caption:
        "Guest-side recovery on this trip capped at $500 under standard protection. Host plan economics are separate from what Turo can collect from the guest.",
    },
    {
      type: "stats",
      title: "Claim snapshot (approximate)",
      description: "Round numbers from one incident—verify your own trip details in the app.",
      items: [
        { label: "Repair estimate", value: "~$1,500", detail: "Body shop quote for trip damage." },
        { label: "Guest recovery", value: "$500", detail: "Amount shown on Turo resolution screen." },
        { label: "Host out-of-pocket", value: "~$1,000", detail: "After guest recovery; excludes downtime and lost trips." },
        { label: "Plan responsibility", value: "$2,750", detail: "90% / More earnings plan ceiling (US, 2026 structure)." },
      ],
    },
    {
      type: "prose",
      title: "Three US host earnings plans in 2026",
      paragraphs: [
        "Turo simplified US host plans in early 2026. The tradeoff is consistent: higher trip share, higher damage responsibility. Turo publishes these thresholds in the Help Center—always confirm live terms for your market and booking date.",
        "More peace of mind (70% host share) carries a $250 damage responsibility. Balanced (80%) carries $1,500. More earnings (90%) carries $2,750. Liability insurance limits and guest protection are separate layers—this article focuses on physical damage economics.",
      ],
    },
    {
      type: "figure",
      src: "/blog/shared/turo-earnings-plans-2026.png",
      alt: "Chart comparing Turo host earnings plans with seventy, eighty, and ninety percent share and damage responsibility",
      caption:
        "Illustrative summary of Turo’s published US plan tradeoffs (2026). Cross-check against Turo’s Help Center before you switch plans.",
    },
    {
      type: "pullquote",
      quote:
        "On an economy car, you may need roughly 15–16 months without a deductible-worthy incident before the 90% plan beats the 70% plan on plan economics alone.",
      attribution: "Paraphrased from a r/turo host comment",
    },
    {
      type: "prose",
      title: "The 16-month rule (economy cars)",
      paragraphs: [
        "After I shared this on Reddit, another host walked through the math more clearly than I had. Example: a car grossing about $800/month before the plan. On 90%, Turo’s take might be about $80/month; on 70%, about $240/month—a spread near $160/month in Turo’s favor on the lower plan.",
        "The damage responsibility gap between 90% and 70% is $2,500 ($2,750 minus $250). Divide spread into gap: about 15–16 months with no deductible-worthy incident before 90% wins on plan choice alone.",
        "On a higher-earning car—say ~$2,000/month gross—the monthly spread might be ~$400. Break-even drops to roughly seven months without a major incident. At that earnings level, 90% can make sense if you actually keep cash reserves.",
      ],
    },
    {
      type: "figure",
      src: "/blog/shared/turo-90-plan-breakeven.png",
      alt: "Infographic explaining when the ninety percent Turo plan breaks even versus seventy percent for economy hosts",
      caption: "Plan choice is a bet on incident frequency and monthly gross—not just “I want more per trip.”",
    },
    {
      type: "comparison",
      title: "When 90% makes sense vs when it does not",
      goodTitle: "90% can fit when…",
      badTitle: "Reconsider 90% when…",
      good: [
        "Monthly gross per car is high enough that the plan spread is large",
        "You have cash reserves to absorb a $1,000–$2,750 hit without panic",
        "You go many months between deductible-worthy incidents",
        "You track true profit—not only trip payout",
      ],
      bad: [
        "You are on your first car and still learning operations",
        "One $1,000 out-of-pocket claim would wipe your quarter",
        "Economy gross means the monthly plan spread is small",
        "You chose 90% only because it sounded like “more money”",
      ],
    },
    {
      type: "prose",
      title: "Guest protection is not your host plan",
      paragraphs: [
        "Hosts often conflate guest protection on a trip with host earnings plan economics. They are different levers. Guest protection caps what Turo can recover from the guest for certain costs. Your earnings plan sets your damage responsibility framework with Turo.",
        "That is why you can see a $1,500 repair, a $500 guest payment, and still owe roughly $1,000 as the host. It is not necessarily a claims-process error—it is the product structure showing up in one incident.",
      ],
    },
    {
      type: "callout",
      variant: "warning",
      title: "Trip payout is not the same as profit",
      body: "When I stacked depreciation, cleaning, time, a soft month, and this claim, I was not sure the car was net profitable at three months. Break-even on a good month, losing on a bad one. That is the part that made me want to quit—not filing the claim itself.",
    },
    {
      type: "steps",
      title: "What I would tell a new host now",
      items: [
        {
          title: "Run plan math before you list",
          body: "Use trailing monthly gross and count months to break even between 70% and 90%—not your best weekend.",
        },
        {
          title: "Keep reserves, not optimism",
          body: "If one incident would wreck your month, the highest share plan is probably the wrong flex.",
        },
        {
          title: "Document every trip like you will dispute it",
          body: "Pickup and dropoff photos, interior, mileage, fuel, smells, existing wear. Claims are easier to file than to win economically.",
        },
        {
          title: "Use slow months on listing basics",
          body: "When demand dips, I worked on hero photos—light, recognizable backgrounds, wider framing—because clicks matter more when fewer guests search.",
        },
      ],
    },
    {
      type: "figure",
      src: "/blog/shared/turo-hero-flat-light.png",
      alt: "Black Tesla listing photo in flat overcast light by the water",
      caption:
        "Flat light on dark paint is hard to read in search—a separate problem from insurance, but part of the same slow-month “fix what you ignored when busy” list.",
    },
    {
      type: "figure",
      src: "/blog/shared/turo-hero-golden-hour.png",
      alt: "Same black Tesla at golden hour on Ocean Drive Miami Beach",
      caption:
        "Better light plus a recognizable spot—guests picture the trip before they read the description.",
    },
    {
      type: "checklist",
      title: "Before you switch earnings plans",
      items: [
        "Export three months of trip revenue per vehicle (not one good week)",
        "Calculate monthly spread between 70% and 90% on that gross",
        "Divide the $2,500 responsibility gap by the spread → months to break even",
        "Ask whether you have had (or expect) a deductible event per year",
        "Confirm current plan names and thresholds in Turo’s Help Center for your state",
      ],
    },
    {
      type: "prose",
      id: "not-quitting",
      title: "Am I quitting?",
      paragraphs: [
        "Not yet. I am pausing before a second car until I rerun the numbers on 70% vs 90% with real trailing data. If you are in the same spot, you are not necessarily bad at Turo—you might be learning risk math expensively, like I did.",
        "If this helped, compare it with Turo’s official earnings plan pages linked below and talk to hosts in your market. Florida summer demand, airport delivery, and vehicle class all change the spreadsheet.",
      ],
    },
  ],
  "tips-for-selling-a-car-on-facebook-marketplace": [
    {
      type: "steps",
      title: "Photo order that gets messages",
      items: [
        {
          title: "Hero first",
          body: "Front three-quarter, full car in frame, crop buffer around bumpers. That is the Marketplace thumbnail.",
        },
        {
          title: "Then the walk-around",
          body: "Driver side, passenger side, rear three-quarter, interior, dash. Stop repeating the same driveway crop.",
        },
        {
          title: "One honest defect",
          body: "A dent or scratch photo saves the meetup. Hiding it in shadows is not a photo tip—it is a trust problem.",
        },
        {
          title: "Edit last",
          body: "If capture is solid, clean background and light on the real files. See the Marketplace edit guide for that step.",
        },
      ],
    },
    {
      type: "prose",
      title: "What this article is not",
      paragraphs: [
        "It is not how to transfer a title, avoid scams, or price against KBB. Those searches are larger and they are not Shoturo’s job.",
        "If you already have photos and need the edit sequence, use the Facebook Marketplace editing article instead of duplicating it here.",
      ],
    },
  ],
  "how-to-enhance-car-listing-photos": [
    {
      type: "steps",
      title: "When to enhance vs reshoot",
      items: [
        {
          title: "Check focus and crop",
          body: "If the car is soft or clipped, reshoot. Enhancement cannot invent a bumper Turo or Marketplace will crop off.",
        },
        {
          title: "Name the actual problem",
          body: "Dark paint, flat overcast, or a busy driveway. Those are presentation problems on a real upload.",
        },
        {
          title: "Fix scene and light together",
          body: "A brighter car on a still-messy driveway still looks cheap. Background and lighting belong in one pass.",
        },
        {
          title: "Keep the same vehicle",
          body: "If the output changes badges, body lines, or color, you are generating, not enhancing. Discard it.",
        },
      ],
    },
    {
      type: "prose",
      title: "Why generic photo enhancers fail listings",
      paragraphs: [
        "Tools ranked for “photo enhancer” or “image enhancer” optimize faces, noise, and social crops. Listing buyers inspect paint and wheels.",
        "Use an automotive workflow that starts from your file. Shoturo’s enhancer is that job: real car, cleaner presentation, pay-as-you-go credits.",
      ],
    },
  ],
};

export function getBlogArticleSections(slug: string): ArticleSection[] {
  const sections = BLOG_ARTICLE_SECTIONS[slug] ?? [];
  return mergeBlogArticleFigures(slug, sections);
}
