import twilio from "twilio";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required environment variable: ${name}`);
  return v;
}

export function createTwilioClient() {
  const accountSid = requireEnv("TWILIO_ACCOUNT_SID");
  const apiKeySid = process.env.TWILIO_API_KEY_SID;
  const apiKeySecret = process.env.TWILIO_API_KEY_SECRET;
  if (apiKeySid && apiKeySecret) {
    return twilio(apiKeySid, apiKeySecret, { accountSid });
  }
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (authToken) {
    return twilio(accountSid, authToken);
  }
  throw new Error(
    "Set TWILIO_AUTH_TOKEN, or TWILIO_API_KEY_SID + TWILIO_API_KEY_SECRET (with TWILIO_ACCOUNT_SID)",
  );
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
