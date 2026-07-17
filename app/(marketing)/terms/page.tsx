import { MARKETING_SHELL_NARROW } from "@/lib/marketing-section";

export const metadata = {
  title: "Terms of Service",
  description: "Shoturo terms of service. Rules and conditions for using the service.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <article className={`${MARKETING_SHELL_NARROW} py-16 md:py-24`}>
        <h1 className="text-3xl font-bold text-foreground md:text-4xl">Terms of Service</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US")}</p>

        <div className="mt-12 space-y-10 text-muted-foreground prose prose-neutral dark:prose-invert max-w-none">
          <section>
            <h2 className="text-xl font-semibold text-foreground">1. Acceptance</h2>
            <p className="mt-2 leading-relaxed">
              By using Shoturo, you agree to these Terms of Service. If you do not agree, do not use the service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">2. The Service</h2>
            <p className="mt-2 leading-relaxed">
              Shoturo provides AI-powered photo enhancement for Turo hosts. You upload car photos; we process them with AI to replace backgrounds and improve lighting. Access is granted after purchasing a package. Each paid photo corresponds to one finished edit.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">3. Your Responsibilities</h2>
            <p className="mt-2 leading-relaxed">
              You must have the right to use any photos you upload. You will not use Shoturo for illegal purposes, to infringe others&apos; rights, or to create misleading content. You are responsible for complying with Turo&apos;s policies when using our output on your listings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">4. Payment and Refunds</h2>
            <p className="mt-2 leading-relaxed">
              Packages are one-time purchases. Refunds are handled case by case; contact support if you have technical issues or are unsatisfied. We aim to help you get good results.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">5. Intellectual Property</h2>
            <p className="mt-2 leading-relaxed">
              You retain rights to your original photos. By using the service, you grant us a license to process them. The resulting enhanced images are yours to use for your Turo listings and personal use.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">6. Limitation of Liability</h2>
            <p className="mt-2 leading-relaxed">
              Shoturo is provided &quot;as is.&quot; We are not liable for indirect, incidental, or consequential damages. Our liability is limited to the amount you paid for the package in question.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">7. Changes</h2>
            <p className="mt-2 leading-relaxed">
              We may update these terms. Continued use after changes means you accept them. We will notify you of material changes when practical.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">8. Contact</h2>
            <p className="mt-2 leading-relaxed">
              For questions about these terms, contact us at the email listed on our website.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
