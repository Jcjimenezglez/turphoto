import { NextResponse } from "next/server";
import { CONTACT_EMAIL, getSiteUrl } from "@/lib/site-url";

export async function GET() {
  const base = getSiteUrl();
  const expires = new Date();
  expires.setFullYear(expires.getFullYear() + 1);

  const body = `Contact: mailto:${CONTACT_EMAIL}
Expires: ${expires.toISOString().replace(/\.\d{3}Z$/, "Z")}
Preferred-Languages: en
Canonical: ${base}/.well-known/security.txt

# Shoturo security contact
# Report vulnerabilities responsibly via email.
`;

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=900",
    },
  });
}
