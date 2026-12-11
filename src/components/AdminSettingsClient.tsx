"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { AnnouncementItem } from "@/lib/announcements";

export interface ProductOption {
  slug: string;
  name: string;
}

export interface ProductImageOverrideItem {
  id: number;
  product_slug: string;
  image_url: string;
  alt_text: string | null;
}

interface AdminSettingsClientProps {
  initialAnnouncements: AnnouncementItem[];
  products: ProductOption[];
  initialOverrides: ProductImageOverrideItem[];
}

export function AdminSettingsClient({
  initialAnnouncements,
  products,
  initialOverrides,
}: AdminSettingsClientProps) {
  // Announcement Bar state
  const [announcements, setAnnouncements] =
    useState<AnnouncementItem[]>(initialAnnouncements);
  const [savingAnn, setSavingAnn] = useState(false);
  const [annMessage, setAnnMessage] = useState<string | null>(null);

  // Custom Product Image Overrides state
  const [overrides, setOverrides] =
    useState<ProductImageOverrideItem[]>(initialOverrides);
  const [selectedSlug, setSelectedSlug] = useState(products[0]?.slug ?? "");
  const [imageUrl, setImageUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [savingImg, setSavingImg] = useState(false);
  const [imgMessage, setImgMessage] = useState<string | null>(null);

  async function saveAnnouncements(e: React.FormEvent) {
    e.preventDefault();
    setSavingAnn(true);
    setAnnMessage(null);
    try {
      const res = await fetch("/api/settings/announcement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: announcements }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setAnnMessage(data.error || "Could not save announcements.");
      } else {
        setAnnMessage("Announcement bar updated live.");
      }
    } catch {
      setAnnMessage("Network error saving announcements.");
    } finally {
      setSavingAnn(false);
    }
  }

  async function addCustomImage(e: React.FormEvent) {
    e.preventDefault();
    setSavingImg(true);
    setImgMessage(null);
    try {
      const res = await fetch("/api/admin/product-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: selectedSlug,
          imageUrl,
          altText,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        override?: ProductImageOverrideItem;
      };
      if (!res.ok || !data.ok || !data.override) {
        setImgMessage(data.error || "Could not add custom image.");
      } else {
        setOverrides((prev) => [data.override!, ...prev]);
        setImageUrl("");
        setAltText("");
        setImgMessage("Custom image added to product gallery.");
      }
    } catch {
      setImgMessage("Network error adding custom image.");
    } finally {
      setSavingImg(false);
    }
  }

  async function deleteCustomImage(id: number) {
    try {
      const res = await fetch(`/api/admin/product-images?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setOverrides((prev) => prev.filter((o) => o.id !== id));
      }
    } catch {
      // ignore
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Announcement Bar Editor */}
      <section className="lg:col-span-6 border border-hairline p-6 sm:p-8">
        <p className="text-[11px] font-sans font-medium tracking-[0.12em] uppercase text-vintage-cherry mb-1">
          STOREFRONT HEADER
        </p>
        <h2 className="font-serif text-3xl mb-2">Announcement Bar</h2>
        <p className="text-[13px] text-ink-black/70 mb-6">
          Edit the rotating announcement lines displayed at the top of every
          storefront page.
        </p>

        <form onSubmit={saveAnnouncements} className="space-y-4">
          {announcements.map((item, idx) => (
            <div
              key={idx}
              className="border border-hairline p-4 space-y-3 bg-soft-grey/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/60">
                  Line {idx + 1}
                </span>
                {announcements.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setAnnouncements((prev) =>
                        prev.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-ink-black/50 hover:text-vintage-cherry cursor-pointer"
                    aria-label="Remove announcement line"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                value={item.text}
                onChange={(e) => {
                  const val = e.target.value;
                  setAnnouncements((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, text: val } : row))
                  );
                }}
                placeholder="Announcement message"
                className="w-full h-10 px-3 rounded-[2px] border border-ink-black/20 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={item.cta}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAnnouncements((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, cta: val } : row
                      )
                    );
                  }}
                  placeholder="CTA Label (e.g. SHOP NOW)"
                  className="h-10 px-3 rounded-[2px] border border-ink-black/20 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
                />
                <input
                  type="text"
                  value={item.href}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAnnouncements((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, href: val } : row
                      )
                    );
                  }}
                  placeholder="/collections/the-christmas-era"
                  className="h-10 px-3 rounded-[2px] border border-ink-black/20 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
                />
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                setAnnouncements((prev) => [
                  ...prev,
                  { text: "", cta: "SHOP NOW", href: "/shop" },
                ])
              }
              className="inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.06em] text-ink-black/75 hover:text-vintage-cherry cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              Add Line
            </button>

            <Button type="submit" variant="purchase" disabled={savingAnn}>
              {savingAnn ? "Saving..." : "Save Announcement"}
            </Button>
          </div>

          {annMessage && (
            <p className="text-[12px] font-sans text-vintage-cherry">
              {annMessage}
            </p>
          )}
        </form>
      </section>

      {/* Custom Product Image Overrides */}
      <section className="lg:col-span-6 border border-hairline p-6 sm:p-8">
        <p className="text-[11px] font-sans font-medium tracking-[0.12em] uppercase text-vintage-cherry mb-1">
          VISUAL MERCHANDISING
        </p>
        <h2 className="font-serif text-3xl mb-2">Custom Product Images</h2>
        <p className="text-[13px] text-ink-black/70 mb-6">
          Attach custom lookbook or detail photos (placed in{" "}
          <code className="font-mono">/brand-assets/products/</code> or hosted
          URLs) to appear first in any product&apos;s gallery alongside
          Fourthwall&apos;s mockups.
        </p>

        <form onSubmit={addCustomImage} className="space-y-4">
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
              Product
            </label>
            <select
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="w-full h-11 px-3 rounded-[2px] border border-ink-black/20 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
            >
              {products.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
              Image Path or URL
            </label>
            <input
              type="text"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/brand-assets/products/evergreen-editorial.jpg"
              className="w-full h-11 px-3 rounded-[2px] border border-ink-black/20 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
              Alt Text (optional)
            </label>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Editorial lifestyle view"
              className="w-full h-11 px-3 rounded-[2px] border border-ink-black/20 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={savingImg}>
              {savingImg ? "Adding..." : "Add Custom Image"}
            </Button>
          </div>

          {imgMessage && (
            <p className="text-[12px] font-sans text-vintage-cherry">
              {imgMessage}
            </p>
          )}
        </form>

        {overrides.length > 0 && (
          <div className="mt-6 pt-5 border-t border-hairline divide-y divide-hairline">
            {overrides.map((ov) => (
              <div
                key={ov.id}
                className="py-3 flex items-center justify-between gap-3 text-[12px]"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">{ov.product_slug}</p>
                  <p className="text-ink-black/60 font-mono truncate">
                    {ov.image_url}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCustomImage(ov.id)}
                  aria-label="Delete custom image"
                  className="p-1.5 text-ink-black/50 hover:text-vintage-cherry cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
