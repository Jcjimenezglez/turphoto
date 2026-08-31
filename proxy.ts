import { clerkMiddleware } from "@clerk/nextjs/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  REFERRAL_CODE_LENGTH,
  REFERRAL_COOKIE_MAX_AGE_SECONDS,
  REFERRAL_COOKIE_NAME,
} from "@/lib/referrals-shared";

const REFERRAL_CODE_PATTERN = /^[A-Z0-9]+$/;

function captureReferralCookie(request: NextRequest): NextResponse | null {
  const rawRef = request.nextUrl.searchParams.get("ref");
  if (!rawRef) return null;

  const normalized = rawRef.trim().toUpperCase();
  const hasValidCode =
    normalized.length === REFERRAL_CODE_LENGTH && REFERRAL_CODE_PATTERN.test(normalized);

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.searchParams.delete("ref");
  const response = NextResponse.redirect(rewriteUrl);

  if (hasValidCode) {
    response.cookies.set({
      name: REFERRAL_COOKIE_NAME,
      value: normalized,
      maxAge: REFERRAL_COOKIE_MAX_AGE_SECONDS,
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  return response;
}

const clerk = clerkMiddleware(async (auth, request) => {
  // Signed-in users landing on the marketing homepage go straight to the tool.
  if (request.nextUrl.pathname === "/") {
    const { userId } = await auth();
    if (userId) {
      return NextResponse.redirect(new URL("/home", request.url));
    }
  }
});

export default function middleware(request: NextRequest, event: NextFetchEvent) {
  const referralResponse = captureReferralCookie(request);
  if (referralResponse) return referralResponse;

  return clerk(request, event);
}

export const config = {
  matcher: [
    "/",
    "/admin(.*)",
    "/billing(.*)",
    "/checkout(.*)",
    "/home(.*)",
    "/c(.*)",
    "/photos(.*)",
    "/garage(.*)",
    "/affiliate(.*)",
    "/history(.*)",
    "/uploads(.*)",
    "/locations",
    "/studio",
    "/lighting",
    "/examples",
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/(api|trpc)(.*)",
  ],
};
