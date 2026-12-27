import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { BUSINESS_INFO } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Ali's Hair Salon collects, protects, and uses customer booking and enquiry information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Legal & Privacy"
          title="Privacy Policy"
          description="Our commitment to transparent, respectful handling of your personal information."
          backgroundImage="/images/service-classic-haircut.jpg"
        />

        <section className="py-20 max-w-4xl mx-auto px-5 sm:px-8 space-y-10 text-sm text-ivory/70 leading-relaxed">
          <p className="text-xs uppercase tracking-[0.2em] text-gold">
            Last Updated: December 2026
          </p>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl text-soft-white">1. Information We Collect</h2>
            <p>
              When you submit an online appointment request, contact enquiry, or testimonial on{" "}
              {BUSINESS_INFO.name}, we may collect your full name, email address, phone number,
              preferred service, preferred barber, requested date and time (America/Toronto), and
              any optional grooming instructions you share.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl text-soft-white">2. How We Use Your Information</h2>
            <p>
              We use your information strictly to review appointment availability, send
              transactional booking confirmations or status updates, respond to direct enquiries,
              and manage internal customer service records. Automated AI lead scoring (Google
              Gemini) assists our team solely in prioritizing genuine enquiries and never invents
              customer facts or confirms appointments automatically.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl text-soft-white">
              3. Transactional vs. Promotional Emails
            </h2>
            <p>
              Transactional emails (booking acknowledgements, confirmations, reschedules, and
              cancellations) are sent in direct response to your appointment request. Promotional
              updates are strictly opt-in and include an unsubscribe mechanism.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl text-soft-white">
              4. Data Storage &amp; Security
            </h2>
            <p>
              Booking records are stored securely in PostgreSQL with server-side validation, rate
              limiting, and role-based administrator authentication. API keys, webhook secrets, and
              database credentials are never exposed in client-side code. Internal lead summaries
              may also sync to our private Google Sheets CRM and n8n workflow under restricted
              credentials.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl text-soft-white">5. Your Privacy Rights</h2>
            <p>
              You may request access to, correction of, or deletion of your personal data at any
              time by emailing{" "}
              <a href={`mailto:${BUSINESS_INFO.email}`} className="text-gold underline">
                {BUSINESS_INFO.email}
              </a>
              .
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10">
            <h2 className="font-serif text-2xl text-soft-white">Contact for Privacy Matters</h2>
            <p>
              {BUSINESS_INFO.name}
              <br />
              {BUSINESS_INFO.fullAddress}
              <br />
              Email:{" "}
              <a href={`mailto:${BUSINESS_INFO.email}`} className="text-gold">
                {BUSINESS_INFO.email}
              </a>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
