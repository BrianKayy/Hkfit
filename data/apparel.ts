import upcomingProducts from "./upcoming-products.json";
import imageFiles from "./product-images.json";
import optimizedImages from "./optimized-images.json";

export type ProductColor = { label: string; value: string; image?: string; images?: string[] };
export type ApparelProduct = {
  slug: string;
  name: string;
  price: string | null;
  upcoming: boolean;
  category: string;
  label: string;
  description: string;
  includes: string;
  colors: ProductColor[];
  sizes: string[];
  images: string[];
  pieces?: { slug: string; name: string }[];
  setSlug?: string;
};

export const STORAGE_BASE = "https://pwipbjkeudawdteblpbt.supabase.co/storage/v1/object/public/store%20images";
type Folder = keyof typeof imageFiles;
export function imageUrl(folder: Folder, file: string) {
  const source = `${STORAGE_BASE}/${encodeURIComponent(folder)}/${encodeURIComponent(file)}`;
  // Assets are compressed ahead of time, so shoppers never wait for storage downloads.
  return (optimizedImages as Record<string, string | null>)[source] ?? "";
}

const palette: Record<string, string> = {
  Blue: "#466fa0", "Light blue": "#abcbe1", "Honey pink": "#e8abb3", "Light green": "#abc9a0",
  Yellow: "#e1cd63", "Dark purple": "#51415b", Red: "#af3940", Coffee: "#674b41", Khaki: "#bcae90",
  "Off-white": "#eeeae2", "Dark grey": "#555653", "Light grey": "#c5c5bf", Apricot: "#ead0b5",
  Black: "#171817", White: "#f7f7f2", Cream: "#e7e0ce", Grey: "#8c8c88",
  Charcoal: "#4c4e4c", Burgundy: "#682f40", Pink: "#d994aa", Purple: "#a394b6",
  "Deep purple": "#574463", "Sky blue": "#b7d7de", Green: "#707e65", Navy: "#263747", Sand: "#c5b499", Teal: "#356473", Brown: "#685047",
  Cranberry: "#91283f", "Petrol blue": "#24495f", Taupe: "#857661", "Dusty rose": "#c78f88",
};
type ColorSpec = [label: string, ...filenameMatches: string[]];

function product(folder: Folder, slug: string, name: string, category: string,
  description: string, includes: string, colorSpecs: ColorSpec[], cover?: string): ApparelProduct {
  const files = imageFiles[folder].filter(file => Boolean(imageUrl(folder, file)));
  // Prefer the named front view; preserve every verified upload in the gallery.
  if (cover && files.includes(cover)) {
    files.splice(files.indexOf(cover), 1);
    files.unshift(cover);
  }
  return {
    slug, name, price: null, upcoming: false, category, label: "The new collection", description, includes,
    sizes: ["S", "M", "L", "XL"],
    images: files.map(file => imageUrl(folder, file)),
    colors: colorSpecs.map(([label, ...matches]) => {
      const views = files.filter(file => matches.some(prefix => file.startsWith(prefix)));
      const representative = views.find(file => file === cover)
        ?? views.find(file => /\(AI Fashion Models\)\.(jpg|png)$/i.test(file))
        ?? views[0];
      const images = representative
        ? [representative, ...views.filter(file => file !== representative)].map(file => imageUrl(folder, file))
        : [];
      return { label, value: palette[label] ?? "#888", image: images[0], images };
    }),
  };
}
const womenColors: ColorSpec[] = [
  ["Black", "BLACK SET"], ["Burgundy", "BURGONDY SET"], ["Cranberry", "BURGUNDY SET"],
  ["Charcoal", "DARK GREY SET"], ["Petrol blue", "DEEP GREY SET"], ["Grey", "GREY SET"],
  ["Taupe", "GREEEY SET"], ["Pink", "PINK SET"], ["Dusty rose", "PINKA SET"],
];

const setPrices: Record<string, string | null> = {
  x03: null, h001: null, a236: null, h003: null, h11: null, "3181": null,
};

const completeSets: ApparelProduct[] = Object.entries(setPrices).map(([style, price]) => {
  const pieces = upcomingProducts.filter(piece => piece.slug.startsWith(style + "-"));
  const first = pieces[0];
  const included = pieces.map(piece => piece.name.slice(style.length + 1).toLowerCase());
  const contents = new Intl.ListFormat("en", { type: "conjunction" }).format(included);
  return {
    slug: style + "-complete-set", name: style.toUpperCase() + " Complete Set",
    category: first.category.split(" / ")[0] + " / Sets", price, upcoming: price === null,
    label: "Complete set", description: "The matching " + contents + " in one set.",
    includes: "One of each: " + contents + ".",
    colors: first.colors.filter(color => pieces.every(p => p.colors.includes(color)))
      .map(label => ({ label, value: palette[label] })),
    sizes: first.sizes.filter(size => pieces.every(p => p.sizes.includes(size))),
    images: [], pieces: pieces.map(({ slug, name }) => ({ slug, name })),
  };
});

export const apparelProducts: ApparelProduct[] = [
  product("Leggings-normal", "Women’s 3 Set Seamless Active Wear", "Women’s 3 Set Seamless Active Wear", "Women / Sets",
    "A coordinated three-piece seamless activewear set for your everyday rotation. Wear together or style each piece your way.",
    "One three-piece seamless activewear set.", womenColors, "BLACK SET WITH LOGOjpg (AI Fashion Models).png"),
  product("leggings-flared-high-waist", "womens-high-waisted-v-flare-leggings", "High-Waist Flared Leggings", "Women / Bottoms",
    "A high-rise silhouette with a flared leg. Wear with your favourite essentials for a balanced, understated look.",
    "One pair of high-waist flared leggings.",
    [["Black","FLARRED BLACK"],["Green","FLARRED GREEN"],["Sky blue","FLARRED SKY BLUE"],["White","FLARRED WHITE"]], "FLARRED BLACK (AI Fashion Models).jpg"),
  product("Men-pants", "flex-mens-dry-fit-fitness-trousers", "Everyday Pants", "Men / Bottoms",
    "An easy foundation for a considered wardrobe. A clean silhouette that pairs effortlessly with the collection.",
    "One pair of pants.", [["Black","WhatsApp Image 2026-09-27 at 04.39.00.jpeg"],["Charcoal","WhatsApp Image 2026-09-27 at 04.39.00 (1)"],["Grey","WhatsApp Image 2026-09-27 at 04.39.00 (2)", "WhatsApp Image 2026-09-27 at 04.39.00 (3)"]], "WhatsApp Image 2026-09-27 at 04.39.00.jpeg"),
  product("Men-set-zipper", "mens-lightweight-two-piece-athletic-set", "Zip-Up Set", "Men / Sets",
    "A coordinated look with a zip-up top and matching bottoms. Wear together for a complete silhouette, or style each piece separately.",
    "One matching set: zip-up top and bottoms.",
    [["Black","MEN SET BLACK"],["Grey","MEN SET GREY"],["Navy","MEN SET NAVY"],["Sand","MEN SET SAND"]], "MEN SET BLACK LOGO  (AI Fashion Models).jpg"),
  ...upcomingProducts.map(piece => ({
    ...piece,
    setSlug: completeSets.find(set => set.pieces?.some(p => p.slug === piece.slug))?.slug,
    upcoming: true,
    price: null,
    label: "Preview",
    description: piece.name.startsWith("H005 ") ? "Headband preview. Ten colours are planned." : "Part of the upcoming HKFitness collection.",
    includes: /-(pants|leggings|shorts|gloves|socks)$/.test(piece.slug)
      ? "One pair, sold separately." : "One piece, sold separately.",
    colors: piece.colors.map(label => ({ label, value: palette[label] })),
  })),
  ...completeSets,
];
export function getApparelProduct(slug: string) {
  // Requests may contain an encoded segment while static params use the catalog text.
  let decodedSlug = slug;
  try { decodedSlug = decodeURIComponent(slug); } catch { return undefined; }
  return apparelProducts.find(product => product.slug === decodedSlug);
}

