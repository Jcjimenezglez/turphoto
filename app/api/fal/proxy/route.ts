import { NextRequest, NextResponse } from "next/server";
import { createRouteHandler } from "@fal-ai/server-proxy/nextjs";
import { requireToolApiAccess } from "@/lib/tool-access";

const proxy = createRouteHandler({
  allowedUrlPatterns: ["fal.run/**", "queue.fal.run/**"],
  allowedEndpoints: [
    "openrouter/router/vision",
    "openrouter/router/vision/**",
    "fal-ai/**",
    "openai/**",
  ],
  allowUnauthorizedRequests: false,
  isAuthenticated: async () => true,
});

async function authorize() {
  const access = await requireToolApiAccess();
  if (access instanceof NextResponse) return access;
  return null;
}

export async function GET(request: NextRequest) {
  const unauthorized = await authorize();
  if (unauthorized) return unauthorized;
  return proxy.GET(request);
}

export async function POST(request: NextRequest) {
  const unauthorized = await authorize();
  if (unauthorized) return unauthorized;
  return proxy.POST(request);
}

export async function PUT(request: NextRequest) {
  const unauthorized = await authorize();
  if (unauthorized) return unauthorized;
  return proxy.PUT(request);
}
