"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import dynamic from "next/dynamic";
import {
  decryptMarkdownWithKeyMaterial,
  encryptMarkdownWithKeyMaterial,
} from "@/lib/crypto-client";
import {
  clearPadKeyMaterial,
  getPadKeyMaterial,
} from "@/lib/client-secret-store";
import { UnlockForm } from "@/components/unlock-form";

function EditorLoadingSkeleton() {
  return (
    <div className="editor-skeleton">
      <div className="editor-skeleton-toolbar" />
      <div className="editor-skeleton-body">
        <div className="editor-skeleton-line short" />
        <div className="editor-skeleton-line" />
        <div className="editor-skeleton-line" />
        <div className="editor-skeleton-line long" />
        <div className="editor-skeleton-line" />
      </div>
    </div>
  );
}

const MDXEditorInner = dynamic(
  () => import("./mdx-editor-inner").then((m) => m.MDXEditorInner),
  {
    ssr: false,
    loading: () => <EditorLoadingSkeleton />,
  },
);

export function MarkdownEditor({
  slug,
  initialMarkdown,
  initialExpiresAt,
  isProtected,
  initialEncryptedPayload,
}) {
  const [markdown, setMarkdown] = useState(
    isProtected ? "" : initialMarkdown || "",
  );
  const [status, setStatus] = useState("Saved");
  const [ready, setReady] = useState(!isProtected);
  const [needsUnlock, setNeedsUnlock] = useState(false);
  const [keyCheckVersion, setKeyCheckVersion] = useState(0);
  const [expiresAt, setExpiresAt] = useState(
    initialExpiresAt ? new Date(initialExpiresAt) : null,
  );
  const [mounted, setMounted] = useState(false);
  const [editorLoaded, setEditorLoaded] = useState(false);
  const saveErrorToastShown = useRef(false);
  const dirtyRef = useRef(false);
  const encryptedPayloadRef = useRef(initialEncryptedPayload || null);

  useEffect(() => {
    setEditorLoaded(false);
  }, [slug, ready]);

  const expiryText = useMemo(() => {
    if (!expiresAt) return "Expiry unavailable";
    if (!mounted)
      return expiresAt.toISOString().replace("T", " ").replace(".000Z", " UTC");
    return expiresAt.toLocaleString();
  }, [expiresAt, mounted]);

  useEffect(() => {
    if (isProtected && !ready) return;
    if (!dirtyRef.current) return;
    setStatus("Saving...");
    const timer = setTimeout(async () => {
      try {
        let body;
        if (isProtected) {
          const keyMaterial = getPadKeyMaterial(slug);
          if (!keyMaterial) throw new Error("Missing local encryption key.");
          const encryptedPayload = await encryptMarkdownWithKeyMaterial(
            keyMaterial,
            markdown,
          );
          encryptedPayloadRef.current = encryptedPayload;
          body = JSON.stringify({ encryptedPayload, revision: 0 });
        } else {
          body = JSON.stringify({ markdown, revision: 0 });
        }

        const res = await fetch(`/api/pads/${slug}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body,
        });
        if (!res.ok) throw new Error("Save failed");
        const data = await res.json();
        if (data?.expiresAt) setExpiresAt(new Date(data.expiresAt));
        if (data?.encryptedPayload) {
          encryptedPayloadRef.current = data.encryptedPayload;
        }
        setStatus("Saved");
        saveErrorToastShown.current = false;
        dirtyRef.current = false;
      } catch (error) {
        setStatus("Retry needed");
        if (!saveErrorToastShown.current) {
          toast.error(
            error?.message || "Autosave failed. Check your connection.",
          );
          saveErrorToastShown.current = true;
        }
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [markdown, slug, isProtected, ready]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isProtected) return;
    const payload = initialEncryptedPayload;
    const keyMaterial = getPadKeyMaterial(slug);
    if (!keyMaterial) {
      setNeedsUnlock(true);
      return;
    }

    setNeedsUnlock(false);
    if (!payload?.ciphertext) {
      setReady(true);
      return;
    }

    (async () => {
      try {
        const plain = await decryptMarkdownWithKeyMaterial(
          keyMaterial,
          payload,
        );
        setMarkdown(plain);
        encryptedPayloadRef.current = payload;
        dirtyRef.current = false;
        setReady(true);
      } catch {
        toast.error("Unable to decrypt this pad with current password.");
        clearPadKeyMaterial(slug);
        setNeedsUnlock(true);
      }
    })();
  }, [isProtected, initialEncryptedPayload, slug, keyCheckVersion]);

  useEffect(() => {
    if (!isProtected) return;

    const lock = () => {
      const url = `/api/pads/${slug}/lock`;
      clearPadKeyMaterial(slug);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url, new Blob([], { type: "application/json" }));
      } else {
        fetch(url, { method: "POST", keepalive: true });
      }
    };

    window.addEventListener("pagehide", lock);
    return () => window.removeEventListener("pagehide", lock);
  }, [slug, isProtected]);

  if (isProtected && needsUnlock) {
    return (
      <UnlockForm
        slug={slug}
        onUnlocked={() => {
          setNeedsUnlock(false);
          setReady(false);
          setKeyCheckVersion((version) => version + 1);
        }}
      />
    );
  }

  if (isProtected && !ready) {
    return (
      <section className="card stack" aria-live="polite" aria-busy="true">
        <p>Preparing secure pad…</p>
      </section>
    );
  }

  return (
    <section className="editor-shell">
      <div className="editor-head">
        <h1>Pad: {slug}</h1>
        <p>Expires: {expiryText}</p>
        <span className={`status ${status === "Saved" ? "ok" : ""}`}>
          {status}
        </span>
      </div>

      <div className="editor-grid mdx-only">
        <div className="mdx-wrapper">
          <MDXEditorInner
            markdown={markdown}
            setMarkdown={setMarkdown}
            dirtyRef={dirtyRef}
            slug={slug}
            onReady={() => setEditorLoaded(true)}
          />
          {!editorLoaded && (
            <div className="editor-loading-overlay">
              <EditorLoadingSkeleton />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
