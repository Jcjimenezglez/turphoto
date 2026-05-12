import twilio from "twilio";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required environment variable: ${name}`);
  return v;
}

export function createTwilioClient() {
  return twilio(requireEnv("TWILIO_ACCOUNT_SID"), requireEnv("TWILIO_AUTH_TOKEN"));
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
