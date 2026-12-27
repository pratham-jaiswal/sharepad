import Link from "next/link";
import { generateMetadata } from "@/lib/seo";

export const metadata = generateMetadata({
  title: "About | SharePad",
  description:
    "SharePad is a privacy-first Markdown notepad for quick, account-free sharing.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <article className="card prose">
      <h1>About SharePad</h1>
      <p>
        SharePad is a privacy-first Markdown notepad built for quick,
        account-free sharing. Create a pad, write with live preview, and share
        the link—no sign-ups, ads, or behavioral analytics.
      </p>

      <h2>Key Features</h2>
      <ul>
        <li>
          <strong>Zero Friction:</strong> Pick a URL slug, write in Markdown,
          and changes autosave automatically.
        </li>
        <li>
          <strong>Client-Side Encryption:</strong> Password-protected pads are
          encrypted in your browser before upload. Someone needs the password
          to read them, and forgotten passwords cannot be recovered.
        </li>
        <li>
          <strong>Auto-Expiry:</strong> Pads are automatically deleted after the
          configured inactivity period.
        </li>
        <li>
          <strong>Light / Dark / System Themes:</strong> Fits however you work.
        </li>
      </ul>

      <h2>Privacy &amp; Open Source</h2>
      <p>
        SharePad collects only what is needed to keep the service running and
        protect against abuse, and is not a permanent backup. For full details,
        see the <Link href="/privacy">Privacy Policy</Link> and{" "}
        <Link href="/terms">Terms of Service</Link>.
      </p>
      <p>
        The project is open source under the <strong>AGPL-3.0-only</strong>
        license. You can inspect the code or contribute on the{" "}
        <Link href="/source-code">Source Code</Link> page.
      </p>

      <h2>About the Creator</h2>
      <p>
        Built and maintained by <strong>Pratham Jaiswal (MaxxDevs)</strong> in
        my free time. SharePad is free to use—if it saved you some time, you can
        drop a one-time treat in the{" "}
        <a
          href="https://www.patreon.com/collection/1819237"
          target="_blank"
          rel="noopener noreferrer"
        >
          <strong>Treat Jar</strong>
        </a>{" "}
        on{" "}
        <a
          href="https://www.patreon.com/c/MaxxDevs"
          target="_blank"
          rel="noopener noreferrer"
        >
          Patreon
        </a>
        . No subscriptions or perks, just appreciated.
      </p>
      <p>
        Found a bug or have an idea? Reach out on the{" "}
        <Link href="/contact">Contact</Link> page.
      </p>
    </article>
  );
}
