import Link from "next/link";
import { generateMetadata } from "@/lib/seo";

export const metadata = generateMetadata({
  title: "Privacy Policy | SharePad",
  description:
    "Learn what information SharePad processes, why it is used, and how long pads remain available.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <article className="card prose">
      <h1>Privacy Policy</h1>
      <p>
        This policy explains how SharePad handles information when you use the
        service. SharePad does not require an account and does not use
        advertising or behavioral analytics. We do use limited technical
        diagnostics and abuse-prevention measures to operate the service.
      </p>

      <section>
        <h2>1. Who operates SharePad</h2>
        <p>
          SharePad is built and maintained by Pratham Jaiswal (MaxxDevs), who
          operates the service. For privacy questions or requests, use the{" "}
          <Link href="/contact">Contact</Link> page.
        </p>
      </section>

      <section>
        <h2>2. Information processed</h2>
        <ul>
          <li>
            <strong>Pad information:</strong> URL slug, Markdown content,
            timestamps, and expiry information. Public pad content can be read
            by anyone who has its link.
          </li>
          <li>
            <strong>Password-protected pads:</strong> The browser encrypts pad
            content before upload. The server stores ciphertext and a password
            verifier; the plaintext password is not stored. Passwords cannot be
            recovered. The service can still process the slug, encrypted data,
            and technical request information.
          </li>
          <li>
            <strong>Contact messages:</strong> If you use the contact form, we
            process the name, email address, and message you submit so we can
            respond. The message is sent using Resend, our email delivery
            provider.
          </li>
          <li>
            <strong>Technical and security data:</strong> Hosting and
            diagnostics providers may process IP address, request and device
            metadata, timestamps, error details, and performance data. IP
            addresses are also used by application rate limits to reduce abuse.
            Browser error monitoring is configured not to automatically attach
            user PII. We do not intentionally send pad contents or passwords to
            diagnostics providers.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Why we use information</h2>
        <p>
          We use pad information to provide the notepad and sharing features;
          technical data to keep the service reliable, secure, and resistant to
          abuse; and contact details to reply to messages. Depending on the
          applicable law, these activities are needed to provide the service you
          request and/or are based on our legitimate interests in operating and
          protecting SharePad. We do not use this information for targeted ads
          or behavioral profiling.
        </p>
      </section>

      <section>
        <h2>4. Cookies and local storage</h2>
        <p>
          SharePad uses a theme-preference cookie and local storage to remember
          your selected light, dark, or system theme. The cookie can last up to
          one year. Password-protected pads use an HTTP-only cookie for access
          sessions; it expires after 12 hours and can be cleared sooner by
          locking the pad. These cookies support features you choose to use.
          SharePad does not set advertising cookies or use cookies for
          behavioral analytics.
        </p>
      </section>

      <section>
        <h2>5. Storage and deletion</h2>
        <p>
          Pad data is stored in the service database. Pads are set to expire
          after the configured inactivity period (365 days by default), and
          database expiry cleanup may occur after that time rather than at the
          exact moment. SharePad is not a permanent backup; keep your own copy
          of important information. Contact us if you need help with a privacy
          request or a pad removal request.
        </p>
        <p>
          Contact messages and technical diagnostics are retained by SharePad
          and its providers for the time needed to handle the request, maintain
          security and reliability, and meet applicable obligations. Exact
          provider log-retention periods depend on provider and deployment
          settings.
        </p>
      </section>

      <section>
        <h2>6. Service providers</h2>
        <p>
          SharePad uses infrastructure providers for hosting and database
          services, Sentry for error and performance diagnostics, and Resend
          for contact email delivery. They process information to provide those
          services. Their processing may occur in countries other than yours;
          the safeguards and locations depend on the providers and deployment
          configuration.
        </p>
      </section>

      <section>
        <h2>7. Your choices and rights</h2>
        <p>
          You can change or clear your theme preference in your browser and end
          a protected-pad session by locking the pad or clearing its cookies.
          Depending on where you live, you may also have rights to request
          access, correction, deletion, restriction, objection, or a copy of
          personal data, and to complain to your data protection authority. To
          make a request, use the <Link href="/contact">Contact</Link> page.
          We may need enough information to verify and respond to the request.
        </p>
      </section>

      <section>
        <h2>8. Children</h2>
        <p>
          SharePad is not designed for children under 13. If you believe a child
          has provided personal information through the contact form, please
          contact us so we can review the request.
        </p>
      </section>

      <section>
        <h2>9. Changes to this policy</h2>
        <p>
          We may update this policy when our practices or applicable
          requirements change. We will post the revised policy here and update
          the date below.
        </p>
      </section>

      <section>
        <h2>10. Contact</h2>
        <p>
          For privacy questions or requests, use the <Link href="/contact">Contact</Link>
          page.
        </p>
      </section>

      <p style={{ marginTop: "2rem", color: "var(--text-soft)", fontSize: "0.9rem" }}>
        <strong>Last updated:</strong> December 27, 2026
      </p>
    </article>
  );
}
