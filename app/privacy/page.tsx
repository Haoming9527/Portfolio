import { pageMeta } from "@/app/lib/seo";

export const metadata = pageMeta({
  title: "Privacy Policy",
  description:
    "How Shen Haoming’s portfolio collects and uses personal data, in line with Singapore’s PDPA.",
  path: "/privacy",
});

export default function Privacy() {
  return (
    <div className="mx-auto max-w-4xl px-6 pt-16 lg:pt-20">
      <article>
        <header className="space-y-5">
          <h1 className="text-[clamp(2.5rem,5vw,5rem)] font-[560] leading-none tracking-[-0.06em]">
            Privacy Policy
          </h1>
          <p className="text-muted-foreground">Last updated: 16 August 2026</p>
          <p className="text-sm text-primary font-medium">
            This policy complies with Singapore&apos;s <a href="https://www.pdpc.gov.sg/overview-of-pdpa/the-legislation/personal-data-protection-act" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">Personal Data Protection Act (PDPA) 2012</a>
          </p>
        </header>
        <div className="mt-8 space-y-9 leading-relaxed">
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-muted-foreground text-sm">
                This Privacy Policy outlines how personal data is collected, processed, and safeguarded when you interact with this portfolio website. We are committed to collecting only essential information and maintaining the highest standards of data security.
              </p>
            </div>
          <section>
            <h2 className="mb-3 text-2xl font-semibold">Personal Data We Collect</h2>
            <p className="text-muted-foreground">
              In compliance with Singapore&apos;s PDPA, this portfolio website collects minimal personal data. 
              We may also collect data from interactions with website features, including chat or messaging functions, to provide and improve these services.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold">How We Use Your Information</h2>
            <p className="text-muted-foreground">
              We use the information we collect to display guestbook entries, moderate content for appropriateness, 
              improve the website, and ensure security. By signing up, you agree to our Privacy Policy 
              and consent to the collection and use of your personal data for these purposes.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold">Data Protection and Security</h2>
            <p className="text-muted-foreground">
              We implement appropriate security measures to protect your personal data, including 
              encryption for data transmission and secure hosting through trusted providers. 
              However, no method of transmission over the internet is 100% secure, and we cannot 
              guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold">Third-Party Services</h2>
            <p className="text-muted-foreground">
              This website uses the following third-party services:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground">
              <li><strong><a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-foreground underline">Vercel</a></strong> - For website hosting and performance optimization</li>
              <li><strong><a href="https://docs.kinde.com/trust-center/privacy-and-compliance/privacy-policy/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-foreground underline">Kinde Auth</a></strong> - For user authentication in the guestbook</li>
              <li><strong><a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-foreground underline">Supabase</a></strong> - For database hosting and data storage</li>
              <li><strong><a href="https://www.prisma.io/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-foreground underline">Prisma</a></strong> - For database operations</li>
              <li><strong><a href="https://developers.google.com/terms" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-foreground underline">Google Gemini API</a></strong> - Used to generate AI responses for the website chatbot</li>
            </ul>
            <p className="text-muted-foreground mt-2">
              These services have their own privacy policies and data handling practices.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold">Cookies and Tracking</h2>
            <p className="text-muted-foreground">
              This website may use cookies for essential functionality and analytics. 
              You can disable cookies in your browser settings, though this may affect 
              some website functionality.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold">Data Retention</h2>
            <p className="text-muted-foreground">
              We retain personal data only for as long as necessary to fulfill the purposes for which it was collected. 
              We will securely dispose of personal data when it is no longer needed or upon your request.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold">Your Rights</h2>
            <p className="text-muted-foreground">
              Under Singapore&apos;s PDPA, you have rights regarding your personal data, including 
              access, correction, withdrawal of consent, and deletion. If you wish to exercise 
              any of these rights, please contact us using the information provided below.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold">Contact for Data Protection Matters</h2>
            <p className="text-muted-foreground">
              For any questions about this Privacy Policy, data protection matters, or to exercise your rights under PDPA, please contact me:
            </p>
            <div className="bg-muted p-4 rounded-lg mt-3">
              <p className="text-muted-foreground"><strong>Email:</strong> hello@shen-haoming.com</p>
              <p className="text-muted-foreground"><strong>Response time:</strong> I will respond to your inquiry within 30 days as required by PDPA</p>
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold">Changes to This Policy</h2>
            <p className="text-muted-foreground">
              We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. 
              We will notify you of any material changes by posting the updated policy on this website with a new &quot;Last updated&quot; date.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
