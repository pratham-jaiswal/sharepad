"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setPadKeyMaterial } from "@/lib/client-secret-store";
import { createKeyMaterialFromPassword } from "@/lib/crypto-client";

export function CreatePadForm() {
  const [slug, setSlug] = useState("");
  const [joinSlug, setJoinSlug] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const date = new Date();

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    const keyMaterialPromise = password.trim()
      ? createKeyMaterialFromPassword(password)
      : null;
    try {
      const res = await fetch("/api/pads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create pad.");
      if (password.trim()) {
        const keyMaterial = await keyMaterialPromise;
        setPadKeyMaterial(data.slug, keyMaterial);
      }
      toast.success("Pad created.");
      router.push(`/${data.slug}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleJoin(event) {
    event.preventDefault();
    let cleaned = joinSlug.trim().toLowerCase();
    try {
      const path = new URL(cleaned, window.location.origin).pathname;
      cleaned = decodeURIComponent(path.split("/").filter(Boolean).at(-1) || "");
    } catch {
      cleaned = cleaned.replace(/^\/+|\/+$/g, "");
    }

    if (cleaned.length < 6) {
      toast.error("Pad ID must be at least 6 characters.");
      return;
    }
    router.push(`/${cleaned}`);
  }

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>Markdown notes, shared in seconds.</h1>
        <p>No account needed. Add a password to encrypt a pad in your browser.</p>
      </div>

      <div className="hero-forms">
        <form className="card stack" onSubmit={onSubmit}>
          <h2>Create a new pad</h2>
          <label>
            Pad ID
            <input
              required
              minLength={6}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={`sprint-plan-${date.toLocaleString('default', { month: 'long' }).toLowerCase()}-${date.getFullYear()}`}
            />
          </label>
          <label>
            Password (optional)
            <input
              minLength={6}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Protect this pad"
            />
          </label>
          <button disabled={loading} type="submit">
            {loading ? "Creating..." : "Create"}
          </button>
        </form>

        <form className="card stack join-card" onSubmit={handleJoin}>
          <h2>Open an existing pad</h2>
          <label>
            Pad ID or link
            <input
              value={joinSlug}
              required
              minLength={6}
              onChange={(e) => setJoinSlug(e.target.value)}
              placeholder="Paste a pad ID or link"
            />
          </label>
          <button type="submit">Open</button>
        </form>
      </div>
    </section>
  );
}
