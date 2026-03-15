export const metadata = {
  title: "Privacy Policy",
  description: "Shoturo privacy policy. How we collect, use, and protect your information.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <article className="container mx-auto max-w-3xl px-4 py-16 md:px-8 md:py-24">
        <h1 className="text-3xl font-bold text-foreground md:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US")}</p>

        <div className="mt-12 space-y-10 text-muted-foreground prose prose-neutral dark:prose-invert max-w-none">
          <section>
            <h2 className="text-xl font-semibold text-foreground">1. Information We Collect</h2>
            <p className="mt-2 leading-relaxed">
              We collect information you provide directly (account details, email, payment info), usage data (photos you upload, choices you make in the app), and technical data (IP, browser, device) to operate and improve Shoturo.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">2. How We Use Your Information</h2>
            <p className="mt-2 leading-relaxed">
              We use your information to provide the service, process payments, communicate with you, improve our AI and product, and comply with legal obligations. We do not sell your personal information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">3. Photos and AI Processing</h2>
            <p className="mt-2 leading-relaxed">
              Photos you upload are processed by our AI to enhance them. We retain processed images to provide your history and support. We may use anonymized or aggregated data to improve our models, but we do not use your photos for advertising or shared training without your consent.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">4. Data Sharing</h2>
            <p className="mt-2 leading-relaxed">
              We share data only with trusted service providers (hosting, payment processing) necessary to run Shoturo. We may disclose information when required by law or to protect our rights and safety.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">5. Security</h2>
            <p className="mt-2 leading-relaxed">
              We use industry-standard security measures to protect your data. Payment processing is handled by Stripe; we do not store full card numbers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">6. Your Rights</h2>
            <p className="mt-2 leading-relaxed">
              Depending on your location, you may have rights to access, correct, delete, or port your data, or to object to or restrict certain processing. Contact us to exercise these rights.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">7. Contact</h2>
            <p className="mt-2 leading-relaxed">
              For privacy-related questions, contact us at the email listed on our website.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
