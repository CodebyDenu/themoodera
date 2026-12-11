"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          orderNumber,
          subject,
          message,
          website,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(
          data.error ||
            "Could not send your message. Please email hello@themoodera.com."
        );
        return;
      }
      setSuccess(true);
      setName("");
      setEmail("");
      setOrderNumber("");
      setSubject("");
      setMessage("");
    } catch {
      setError("Network error. Please email hello@themoodera.com directly.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot field hidden from users */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
            Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
            Order Number (Optional)
          </label>
          <input
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. #1024"
            className="w-full h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
            Subject
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Sizing, order question, etc."
            className="w-full h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
          Message
        </label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help?"
          className="w-full p-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
        />
      </div>

      {error && <p className="text-[12px] text-vintage-cherry">{error}</p>}
      {success && (
        <p className="text-[13px] text-forest-green font-medium">
          Thank you for reaching out. Your message has been received.
        </p>
      )}

      <Button type="submit" variant="purchase" disabled={loading}>
        {loading ? "Sending..." : "Send Message"}
      </Button>
    </form>
  );
}
