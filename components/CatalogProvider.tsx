"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase-browser";
import type { ApparelProduct } from "@/data/apparel";

import type { Availability } from "@/lib/availability";
type Listing = { sizes?: string[] | null; availability?: Availability; slug: string; price_minor: number | null; sold_out: boolean };
const Catalog = createContext<Record<string, Listing>>({});
export const useListings = () => useContext(Catalog);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [rows, setRows] = useState<Record<string, Listing>>({});
  useEffect(() => {
    let active = true;
    async function refresh() {
      const result = await supabase?.rpc("hk_catalog");
      if (active && result?.data) setRows(Object.fromEntries(result.data.map((r: Listing) => [r.slug, r])));
    }
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("catalog-updated", refresh);
    return () => { active = false; window.removeEventListener("focus", refresh); window.removeEventListener("catalog-updated", refresh); };
  }, []);
  return <Catalog.Provider value={rows}>{children}</Catalog.Provider>;
}

export function listedProduct(p: ApparelProduct, listing?: Listing) {
  if (!listing) return p;
  return { ...p, upcoming: p.upcoming && !listing.price_minor, sizes: listing.sizes ?? p.sizes, price: listing.price_minor === null ? null : "AED " + (listing.price_minor / 100).toFixed(2) };
}
