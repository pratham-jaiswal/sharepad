"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setPadKeyMaterial } from "@/lib/client-secret-store";
import { createKeyMaterialFromPassword } from "@/lib/crypto-client";

export function UnlockForm({ slug, onUnlocked }) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/pads/${slug}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unlock failed.");

      const keyMaterial = await createKeyMaterialFromPassword(
        password,
        data.keyDerivation?.salt || null,
        data.keyDerivation?.iterations || 600_000,
      );
      setPadKeyMaterial(slug, keyMaterial);
      if (onUnlocked) {
        onUnlocked();
      } else {
        router.refresh();
      }

      toast.success("Pad unlocked.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card stack" onSubmit={onSubmit}>
      <h1>Protected Pad</h1>
      <p>Enter the pad password to continue.</p>
      <label>
        Password
        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="Enter password"
          aria-label="Pad password"
        />
      </label>
      <button
        type="submit"
        disabled={loading}
        aria-label={loading ? "Unlocking pad..." : "Unlock pad"}
      >
        {loading ? "Unlocking..." : "Unlock"}
      </button>
    </form>
  );
}
