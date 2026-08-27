export type CustomerStoryListingImage = {
  src: string;
  alt: string;
};

export type CustomerStoryHostData = {
  slug: string;
  turoProfileImage: string;
  listingImages: CustomerStoryListingImage[];
  turoStats?: {
    trips: number;
    rating: number;
    yearsHosting: number;
    fleetSize: number;
  };
  allStarHost?: boolean;
  fleetHighlight?: string;
  workflowChanges: string[];
  guestReview?: { author: string; quote: string };
  storyAngle: string;
};

export const CUSTOMER_STORY_HOST_DATA: Record<string, CustomerStoryHostData> = {
  "carlos-miami-host": {
    slug: "carlos-miami-host",
    turoProfileImage: "/customer-stories/turo-profiles/carlos-miami-host.png",
    listingImages: [
      {
        src: "/customer-stories/listings/carlos-miami-host/lexus-nx.jpg",
        alt: "Lexus NX from Carlos / CAR-GA Management LLC Turo listings in Miami",
      },
      {
        src: "/customer-stories/listings/carlos-miami-host/nissan-sentra.jpg",
        alt: "Nissan Sentra from Carlos / CAR-GA Management LLC Turo listings in Miami",
      },
      {
        src: "/customer-stories/listings/carlos-miami-host/chevrolet-suburban.jpg",
        alt: "Chevrolet Suburban from Carlos / CAR-GA Management LLC Turo listings in Miami",
      },
    ],
    turoStats: { trips: 829, rating: 5.0, yearsHosting: 4, fleetSize: 15 },
    allStarHost: true,
    fleetHighlight: "15-vehicle fleet under CAR-GA Management LLC",
    workflowChanges: [
      "Refreshed hero shots across a 15-car fleet without rescheduling photographers for each unit.",
      "Standardized background and lighting so Lexus, Sentra, and SUV listings read consistently in Turo search.",
      "Used credits per vehicle instead of a dealer-style imaging contract—better fit for a growing host operation.",
    ],
    storyAngle:
      "Carlos runs CAR-GA Management LLC in Miami with 829 completed trips and a 5.0 rating. The challenge was not one hero photo—it was keeping 15 vehicles looking intentional in the same feed.",
  },
  "shaddai-car-rental": {
    slug: "shaddai-car-rental",
    turoProfileImage: "/customer-stories/turo-profiles/shaddai-car-rental.png",
    listingImages: [
      {
        src: "/customer-stories/listings/shaddai-car-rental/chevrolet-equinox.jpg",
        alt: "Chevrolet Equinox on Shaddai Car Rental's Turo host page",
      },
      {
        src: "/customer-stories/listings/shaddai-car-rental/jeep-grand-cherokee.jpg",
        alt: "Jeep Grand Cherokee L on Shaddai Car Rental's Turo host page",
      },
      {
        src: "/customer-stories/listings/shaddai-car-rental/honda-cr-v.jpg",
        alt: "Honda CR-V on Shaddai Car Rental's Turo host page",
      },
      {
        src: "/customer-stories/listings/shaddai-car-rental/volkswagen-tiguan.jpg",
        alt: "Volkswagen Tiguan on Shaddai Car Rental's Turo host page",
      },
    ],
    turoStats: { trips: 281, rating: 5.0, yearsHosting: 5, fleetSize: 16 },
    allStarHost: true,
    fleetHighlight: "16 SUVs and crossovers (Equinox, CR-V, Tiguan, Grand Cherokee)",
    workflowChanges: [
      "Applied the same background direction across Equinox, CR-V, and Tiguan heroes in one week.",
      "Replaced inconsistent lot shots with cleaner scenes that match Shaddai Car Rental branding.",
      "Saw stronger listing views within the first week after the gallery refresh.",
    ],
    storyAngle:
      "Shaddai Car Rental operates 16 vehicles in Miami with five years on Turo. Inventory-scale hosts need gallery consistency faster than a photographer can revisit the lot.",
  },
  "yainery-miami-host": {
    slug: "yainery-miami-host",
    turoProfileImage: "/customer-stories/turo-profiles/yainery-miami-host.png",
    listingImages: [
      {
        src: "/customer-stories/listings/yainery-miami-host/tesla-model-y-1.jpg",
        alt: "Tesla Model Y from Yainery's Turo host page in Miami",
      },
      {
        src: "/customer-stories/listings/yainery-miami-host/tesla-model-y-2.jpg",
        alt: "Tesla Model Y listing photo from Yainery's Turo page",
      },
      {
        src: "/customer-stories/listings/yainery-miami-host/tesla-model-y-3.jpg",
        alt: "Tesla Model Y on Yainery's public Turo listings",
      },
    ],
    turoStats: { trips: 135, rating: 5.0, yearsHosting: 1, fleetSize: 7 },
    allStarHost: true,
    fleetHighlight: "7 vehicles including Tesla Model Y and Ram 1500",
    workflowChanges: [
      "Uploaded listing photos at night and exported cleaner heroes by the next morning.",
      "Skipped photographer scheduling delays that used to block gallery updates.",
      "Refreshed Model Y and truck angles with matched lighting for Miami search thumbnails.",
    ],
    storyAngle:
      "Yainery (Turo profile: Yai) built a 7-car Miami fleet in one year with a perfect 5.0 rating. Speed mattered more than studio perfection—same-day gallery updates won the workflow.",
  },
  "yadira-miami-host": {
    slug: "yadira-miami-host",
    turoProfileImage: "/customer-stories/turo-profiles/yadira-miami-host.png",
    listingImages: [
      {
        src: "/customer-stories/listings/yadira-miami-host/tesla-model-y-1.jpg",
        alt: "Tesla Model Y from Yadira's Turo host page in Miami",
      },
      {
        src: "/customer-stories/listings/yadira-miami-host/tesla-model-y-2.jpg",
        alt: "Tesla Model Y listing photo from Yadira's Turo page",
      },
      {
        src: "/customer-stories/listings/yadira-miami-host/tesla-model-3.jpg",
        alt: "Tesla Model 3 from Yadira's Turo host page in Miami",
      },
    ],
    turoStats: { trips: 413, rating: 5.0, yearsHosting: 1, fleetSize: 9 },
    allStarHost: true,
    fleetHighlight: "9 vehicles—mostly Tesla Model Y in saturated Miami search",
    workflowChanges: [
      "Replaced driveway and parking-lot clutter so Model Y heroes stand out in a crowded Miami feed.",
      "Aligned exterior angles to the same scene tone across the fleet.",
      "Improved trip volume and rate perception after the first-image refresh.",
    ],
    storyAngle:
      "Yadira reached 413 trips in one year with nine vehicles—mostly Model Y—in one of Turo's most competitive markets. Differentiation starts at the thumbnail.",
  },
  "dariana-miami-host": {
    slug: "dariana-miami-host",
    turoProfileImage: "/customer-stories/turo-profiles/dariana-miami-host.png",
    listingImages: [
      {
        src: "/customer-stories/listings/dariana-miami-host/tesla-model-y-1.jpg",
        alt: "Tesla Model Y from Dariana's Turo host page in Miami",
      },
      {
        src: "/customer-stories/listings/dariana-miami-host/tesla-model-y-2.jpg",
        alt: "Tesla Model Y listing photo from Dariana's Turo page",
      },
      {
        src: "/customer-stories/listings/dariana-miami-host/tesla-model-y-3.jpg",
        alt: "Tesla Model Y on Dariana's public Turo listings",
      },
    ],
    turoStats: { trips: 78, rating: 5.0, yearsHosting: 1, fleetSize: 3 },
    allStarHost: true,
    fleetHighlight: "3 Tesla Model Y listings (white, black, blue)",
    workflowChanges: [
      "Refreshed post-repair listing photos in ten minutes instead of waiting a week for a photographer.",
      "Avoided a $200 photographer quote for a gallery that only needed scene and light fixes.",
      "Kept all three Model Y heroes consistent after body work without a reshoot.",
    ],
    guestReview: {
      author: "Maikel",
      quote: "Amazing customer service. Very clean car, I really enjoyed my trip. I do recommend it.",
    },
    storyAngle:
      "Dariana runs three Tesla Model Y listings in Miami. After a repair, she needed new heroes fast—not a $200 photographer wait.",
  },
  "luis-orlando-host": {
    slug: "luis-orlando-host",
    turoProfileImage: "/customer-stories/turo-profiles/luis-orlando-host.png",
    listingImages: [
      {
        src: "/customer-stories/listings/luis-orlando-host/tesla-model-y.jpg",
        alt: "Tesla Model Y from Luis's Turo host page in Orlando",
      },
      {
        src: "/customer-stories/listings/luis-orlando-host/kia-sorento.jpg",
        alt: "Kia Sorento from Luis's Turo host page in Orlando",
      },
      {
        src: "/customer-stories/listings/luis-orlando-host/mercedes-glc.jpg",
        alt: "Mercedes-Benz GLC from Luis's Turo host page in Orlando",
      },
    ],
    turoStats: { trips: 397, rating: 5.0, yearsHosting: 6, fleetSize: 9 },
    allStarHost: true,
    fleetHighlight: "9-vehicle Orlando fleet (Tesla, Kia, Mercedes mix)",
    workflowChanges: [
      "Upgraded mixed-fleet heroes—Model Y, Sorento, GLC—without booking separate shoots per vehicle.",
      "Improved thumbnail clarity for Orlando vacation-market guests scanning on mobile.",
      "Maintained a 5.0 rating across six years by keeping galleries fresh after seasonal demand shifts.",
    ],
    storyAngle:
      "Luis is a six-year All-Star Host in Orlando with 397 trips and nine vehicles. Orlando guests compare thumbnails before they compare trim levels.",
  },
  "a-miami-host": {
    slug: "a-miami-host",
    turoProfileImage: "/customer-stories/turo-profiles/a-miami-host.png",
    listingImages: [
      {
        src: "/customer-stories/listings/a-miami-host/tesla-model-y.jpg",
        alt: "Tesla Model Y from this Miami host's Turo page",
      },
      {
        src: "/customer-stories/listings/a-miami-host/tesla-model-y-2.jpg",
        alt: "Tesla Model Y listing photo from this Miami host's Turo page",
      },
      {
        src: "/customer-stories/listings/a-miami-host/ram-1500.jpg",
        alt: "Ram 1500 from this Miami host's Turo page",
      },
    ],
    workflowChanges: [
      "Replaced photographer cancel/reschedule cycles with same-night uploads and exports.",
      "Picked Miami-appropriate scenes that feel local without driveway clutter.",
      "Published refreshed heroes the same day instead of waiting on a shoot window.",
    ],
    storyAngle:
      "This Miami host wanted listing photos done on their schedule—not a photographer's calendar. Shoturo replaced the wait with a ten-minute gallery refresh.",
  },
  "julio-miami-model-y": {
    slug: "julio-miami-model-y",
    turoProfileImage: "/customer-stories/turo-profiles/julio-miami-model-y.png",
    listingImages: [
      {
        src: "/customer-stories/listings/julio-miami-model-y/tesla-model-y-1.jpg",
        alt: "Tesla Model Y listing photo from Julio's Turo page in Miami",
      },
      {
        src: "/customer-stories/listings/julio-miami-model-y/tesla-model-y-2.jpg",
        alt: "Tesla Model Y on Julio's public Turo listing in Miami",
      },
      {
        src: "/customer-stories/listings/julio-miami-model-y/tesla-model-y-3.jpg",
        alt: "Tesla Model Y gallery photo from Julio's Turo listing",
      },
    ],
    workflowChanges: [
      "Strengthened a single Model Y hero for Turo search without booking a photoshoot.",
      "Cleaned background and lighting on the real upload the same day.",
      "Exported a listing-ready gallery angle that reads clearly at phone thumbnail size.",
    ],
    storyAngle:
      "Julio needed stronger Model Y listing photos on Turo—not a full fleet overhaul. One hero upgrade was enough to improve presentation in Miami search.",
  },
};

export function getCustomerStoryHostData(slug: string): CustomerStoryHostData | undefined {
  return CUSTOMER_STORY_HOST_DATA[slug];
}

export const TESTIMONIAL_STORY_SLUGS: Record<string, string> = {
  Carlos: "carlos-miami-host",
  "Shaddai Car Rental": "shaddai-car-rental",
  Yainery: "yainery-miami-host",
  A: "a-miami-host",
  Yadira: "yadira-miami-host",
  Dariana: "dariana-miami-host",
  Luis: "luis-orlando-host",
  Julio: "julio-miami-model-y",
};
