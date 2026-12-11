"use client";

import React, { useState } from "react";

type Unit = "in" | "cm";

interface SizeRow {
  size: string;
  chestIn: number;
  lengthIn: number;
}

const GARMENT_TABLES: Array<{
  title: string;
  appliesTo: string;
  fitNote: string;
  rows: SizeRow[];
}> = [
  {
    title: "Heavyweight Garment-Dyed Crewneck (9.5 oz)",
    appliesTo: "Little Evergreen — Garment-Dyed Crewneck",
    fitNote: "Relaxed unisex fit with a vintage-washed finish.",
    rows: [
      { size: "S", chestIn: 21.5, lengthIn: 27.5 },
      { size: "M", chestIn: 23.0, lengthIn: 28.5 },
      { size: "L", chestIn: 24.5, lengthIn: 29.5 },
      { size: "XL", chestIn: 26.0, lengthIn: 30.5 },
      { size: "2XL", chestIn: 27.5, lengthIn: 31.5 },
      { size: "3XL", chestIn: 29.0, lengthIn: 32.5 },
    ],
  },
  {
    title: "Midweight Fleece Crewneck (8.0 oz)",
    appliesTo:
      "Little Festive Sausage, Santa's Little Troublemakers, You & Snacks",
    fitNote: "Classic unisex crewneck fit — true to size.",
    rows: [
      { size: "S", chestIn: 20.0, lengthIn: 27.0 },
      { size: "M", chestIn: 22.0, lengthIn: 28.0 },
      { size: "L", chestIn: 24.0, lengthIn: 29.0 },
      { size: "XL", chestIn: 26.0, lengthIn: 30.0 },
      { size: "2XL", chestIn: 28.0, lengthIn: 31.0 },
      { size: "3XL", chestIn: 30.0, lengthIn: 32.0 },
    ],
  },
  {
    title: "Embroidered Cotton Cord Sweatshirt",
    appliesTo: "The Cookie Club — Embroidered Cord Sweatshirt",
    fitNote: "Slightly boxy unisex silhouette in textured cotton cord.",
    rows: [
      { size: "S", chestIn: 21.0, lengthIn: 26.5 },
      { size: "M", chestIn: 22.5, lengthIn: 27.5 },
      { size: "L", chestIn: 24.0, lengthIn: 28.5 },
      { size: "XL", chestIn: 25.5, lengthIn: 29.5 },
      { size: "2XL", chestIn: 27.0, lengthIn: 30.5 },
    ],
  },
  {
    title: "Unisex Lightweight Cotton Tee & Long Sleeve (4.2 oz)",
    appliesTo: "Merry Little Moments Tee, Out of Office Long Sleeve Tee",
    fitNote: "Retail unisex fit in combed ring-spun cotton.",
    rows: [
      { size: "XS", chestIn: 16.5, lengthIn: 27.0 },
      { size: "S", chestIn: 18.0, lengthIn: 28.0 },
      { size: "M", chestIn: 20.0, lengthIn: 29.0 },
      { size: "L", chestIn: 22.0, lengthIn: 30.0 },
      { size: "XL", chestIn: 24.0, lengthIn: 31.0 },
      { size: "2XL", chestIn: 26.0, lengthIn: 32.0 },
    ],
  },
];

export function SizeGuideClient() {
  const [unit, setUnit] = useState<Unit>("in");

  function fmt(inches: number): string {
    if (unit === "in") return `${inches.toFixed(1)}"`;
    return `${(inches * 2.54).toFixed(1)} cm`;
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
        <p className="font-sans text-[13px] text-ink-black/75 max-w-xl">
          <span className="font-medium text-ink-black">How to measure:</span>{" "}
          Lay a similar garment you already love flat on a table. Measure width
          across the chest 1 inch below the armholes, and length from the top
          of the shoulder beside the collar to the bottom hem.
        </p>

        <div className="inline-flex border border-hairline rounded-[2px] shrink-0 self-start">
          <button
            type="button"
            onClick={() => setUnit("in")}
            className={`px-4 py-2 text-[12px] font-medium uppercase tracking-[0.06em] cursor-pointer ${
              unit === "in"
                ? "bg-ink-black text-paper-ivory"
                : "text-ink-black/70 hover:text-ink-black"
            }`}
          >
            Inches
          </button>
          <button
            type="button"
            onClick={() => setUnit("cm")}
            className={`px-4 py-2 text-[12px] font-medium uppercase tracking-[0.06em] cursor-pointer ${
              unit === "cm"
                ? "bg-ink-black text-paper-ivory"
                : "text-ink-black/70 hover:text-ink-black"
            }`}
          >
            CM
          </button>
        </div>
      </div>

      <div className="space-y-12">
        {GARMENT_TABLES.map((table) => (
          <section key={table.title}>
            <h2 className="font-serif text-2xl sm:text-3xl mb-1">
              {table.title}
            </h2>
            <p className="font-sans text-[12px] text-vintage-cherry mb-1">
              Applies to: {table.appliesTo}
            </p>
            <p className="font-sans text-[13px] text-ink-black/70 mb-4">
              {table.fitNote}
            </p>

            <div className="overflow-x-auto border-t border-hairline">
              <table className="w-full text-left text-[13px] font-sans">
                <thead>
                  <tr className="border-b border-hairline text-[11px] uppercase tracking-[0.08em] text-ink-black/55">
                    <th className="py-3 pr-4">Size</th>
                    <th className="py-3 pr-4">Chest Width (Flat)</th>
                    <th className="py-3">Body Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {table.rows.map((r) => (
                    <tr key={r.size}>
                      <td className="py-3 pr-4 font-medium">{r.size}</td>
                      <td className="py-3 pr-4 tabular-nums">
                        {fmt(r.chestIn)}
                      </td>
                      <td className="py-3 tabular-nums">{fmt(r.lengthIn)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
