import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  inferAcquisitionChannel,
  inferDeviceCategory,
  type FirstTouchAttribution,
} from "@/lib/attribution";
import {
  firstTouchFromRequestHeaders,
  parseStoredFirstTouch,
} from "@/lib/attribution-parse";
import { getMixpanel } from "@/lib/mixpanel-server";
import { getClientIpFromRequest, getVercelCountryCode } from "@/lib/request-geo";

const EVENT = "Shoturo User Authenticated";
const INSERT_ID_SUFFIX = "shoturo-user-authenticated-v1";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const mixpanel = getMixpanel();
  if (!mixpanel) {
    // Env not set (e.g. local dev); avoid the client retrying on every navigation.
    return NextResponse.json({ ok: true, skipped: true });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const raw =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as { firstTouch?: unknown }).firstTouch
      : undefined;

  let snapshot: FirstTouchAttribution =
    parseStoredFirstTouch(raw) ?? firstTouchFromRequestHeaders(request);
  const channel = inferAcquisitionChannel(snapshot);
  const deviceCategory = inferDeviceCategory(snapshot.userAgent);
  const geoCountryCode = getVercelCountryCode(request);
  const clientIp = getClientIpFromRequest(request);

  let email: string | null = null;
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    email =
      user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
        ?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? null;
  } catch {
    // still track without email
  }

  const insertId = `${userId}-${INSERT_ID_SUFFIX}`;

  const eventProps: Record<string, string | number | null | undefined> = {
    distinct_id: userId,
    $insert_id: insertId,
    acquisition_channel: channel,
    device_category: deviceCategory,
    ...(geoCountryCode ? { geo_country_code: geoCountryCode } : {}),
    ...(clientIp ? { $ip: clientIp } : {}),
    first_landing_path: snapshot.landingPath,
    first_landing_url: snapshot.landingUrl,
    first_referrer: snapshot.referrer,
    first_utm_source: snapshot.utmSource,
    first_utm_medium: snapshot.utmMedium,
    first_utm_campaign: snapshot.utmCampaign,
    first_utm_content: snapshot.utmContent,
    first_utm_term: snapshot.utmTerm,
    gclid: snapshot.gclid,
    gbraid: snapshot.gbraid,
    wbraid: snapshot.wbraid,
    msclkid: snapshot.msclkid,
    fbclid: snapshot.fbclid,
    first_touch_captured_at: snapshot.capturedAt,
    user_agent: snapshot.userAgent,
    language: snapshot.language,
  };

  await new Promise<void>((resolve) => {
    mixpanel.track(EVENT, eventProps, () => {
      resolve();
    });
  });

  const peopleProps: Record<string, string> = {
    acquisition_channel: channel,
    first_touch_captured_at: snapshot.capturedAt,
    first_landing_path: snapshot.landingPath,
    first_utm_source: snapshot.utmSource ?? "",
    first_utm_medium: snapshot.utmMedium ?? "",
    first_utm_campaign: snapshot.utmCampaign ?? "",
    ...(geoCountryCode ? { first_seen_country_code: geoCountryCode } : {}),
  };
  if (email) {
    peopleProps.$email = email;
  }
  if (clientIp) {
    peopleProps.$ip = clientIp;
  }

  await new Promise<void>((resolve) => {
    mixpanel.people.set_once(userId, peopleProps, () => {
      resolve();
    });
  });

  return NextResponse.json({ ok: true });
}
