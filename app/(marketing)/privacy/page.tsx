import { MARKETING_SHELL_NARROW } from "@/lib/marketing-section";

export const metadata = {
  title: "Privacy Policy",
  description: "Shoturo privacy policy. How we collect, use, and protect your information.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <article className={`${MARKETING_SHELL_NARROW} py-16 md:py-24`}>
        <h1 className="text-3xl font-bold text-foreground md:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US")}</p>

        <div className="mt-12 space-y-10 text-muted-foreground prose prose-neutral dark:prose-invert max-w-none">
          <section>
            <h2 className="text-xl font-semibold text-foreground">1. Information We Collect</h2>
            <p className="mt-2 leading-relaxed">
              We collect information you provide directly (account details, email, payment info), usage data (photos you upload, choices you make in the app), and technical data (IP, browser, device). When you visit our site, we and our analytics and advertising partners may also collect data through cookies and similar technologies—including pages visited, referral sources, and conversion events—to operate, improve, and measure our service and marketing.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">2. How We Use Your Information</h2>
            <p className="mt-2 leading-relaxed">
              We use your information to provide the service, process payments, communicate with you, improve our AI and product, and comply with legal obligations. We use analytics to understand how visitors use our site and to measure the effectiveness of our advertising. We do not sell your personal information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">3. Photos and AI Processing</h2>
            <p className="mt-2 leading-relaxed">
              Photos you upload are processed by our AI to enhance them. We retain processed images to provide your history and support. We may use anonymized or aggregated data to improve our models, but we do not use your photos for advertising or shared training without your consent.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">4. Cookies and Third-Party Analytics</h2>
            <p className="mt-2 leading-relaxed">
              We use Google Analytics to understand how visitors use our site (e.g., pages viewed, time on site, conversion events). We may use Google Ads and other advertising platforms to show you relevant ads and measure campaign performance. These services use cookies and similar technologies; their use of data is governed by their respective privacy policies (e.g., Google&apos;s at policies.google.com/privacy). In some regions, we may ask for your consent before enabling non-essential cookies or analytics.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">5. Data Sharing</h2>
            <p className="mt-2 leading-relaxed">
              We share data with trusted service providers necessary to run Shoturo: hosting (Vercel), payment processing (Stripe), authentication (Clerk), and analytics and advertising (e.g., Google Analytics, Google Ads). We may disclose information when required by law or to protect our rights and safety.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">6. Security</h2>
            <p className="mt-2 leading-relaxed">
              We use industry-standard security measures to protect your data. Payment processing is handled by Stripe; we do not store full card numbers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">7. Your Rights</h2>
            <p className="mt-2 leading-relaxed">
              Depending on your location, you may have rights to access, correct, delete, or port your data, or to object to or restrict certain processing. Contact us to exercise these rights.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">8. Contact</h2>
            <p className="mt-2 leading-relaxed">
              For privacy-related questions, contact us at the email listed on our website.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
