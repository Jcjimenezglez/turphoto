import twilio from "twilio";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required environment variable: ${name}`);
  return v;
}

/**
 * Twilio REST client. Prefer API key auth in production:
 * `TWILIO_API_KEY` + `TWILIO_API_SECRET` + `TWILIO_ACCOUNT_SID`.
 * Otherwise uses `TWILIO_ACCOUNT_SID` + `TWILIO_AUTH_TOKEN` (rotate if leaked).
 */
export function createTwilioClient() {
  const accountSid = requireEnv("TWILIO_ACCOUNT_SID");
  const apiKey = process.env.TWILIO_API_KEY;
  const apiSecret = process.env.TWILIO_API_SECRET;
  if (apiKey || apiSecret) {
    if (!apiKey || !apiSecret) {
      throw new Error("Set both TWILIO_API_KEY and TWILIO_API_SECRET (or omit both to use TWILIO_AUTH_TOKEN)");
    }
    return twilio(apiKey, apiSecret, { accountSid });
  }
  return twilio(accountSid, requireEnv("TWILIO_AUTH_TOKEN"));
}

export type SendSmsInput = {
  to: string;
  body: string;
};

/**
 * Sends one SMS. Use either TWILIO_MESSAGING_SERVICE_SID (recommended) or TWILIO_FROM_NUMBER (E.164).
 */
export async function sendSms(input: SendSmsInput) {
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!messagingServiceSid && !from) {
    throw new Error("Set TWILIO_MESSAGING_SERVICE_SID or TWILIO_FROM_NUMBER");
  }
  const client = createTwilioClient();
  return client.messages.create({
    to: input.to,
    body: input.body,
    ...(messagingServiceSid
      ? { messagingServiceSid }
      : { from: from as string }),
  });
}
