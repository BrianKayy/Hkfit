import { apparelProducts } from "./apparel";

export const collections = [
  {
    "slug": "womens-activewear",
    "name": "Women’s activewear",
    "audience": "Women",
    "category": "All",
    "description": "Explore the women’s three-piece seamless set and high-waist flared leggings, alongside previews of upcoming separates.",
    "guide": "Choose the three-piece set for a coordinated outfit or the flared leggings for a pair to style with your own tops. Upcoming jackets, bras and pants each have their own size and colour options.",
    "question": "Are upcoming women’s styles sold individually?",
    "answer": "Yes. Each preview lists the individual piece and its planned sizes and colours."
  },
  {
    "slug": "mens-activewear",
    "name": "Men’s activewear",
    "audience": "Men",
    "category": "All",
    "description": "Browse Everyday Pants and the matching Zip-Up Set. Preview upcoming men’s separates and explore sizes and colours by style.",
    "guide": "Everyday Pants are a standalone piece. Choose the Zip-Up Set when you want matching layers, or explore the upcoming 3181 jacket and pants as individual pieces.",
    "question": "What comes with the men’s Zip-Up Set?",
    "answer": "The set includes a zip-up top and matching bottoms. You can also choose Everyday Pants as a separate item."
  },
  {
    "slug": "seamless-activewear-sets",
    "name": "Seamless activewear sets",
    "audience": "Women",
    "category": "Sets",
    "description": "Explore the HKFitness women’s three-piece seamless activewear set. View the gallery and compare colour options.",
    "guide": "Choose a colour on the three-piece set’s product page to see the matching look. The gallery shows the silhouette and the size selector lists options for the set.",
    "question": "Which sizes does the three-piece seamless set come in?",
    "answer": "The size selector on the product page shows the sizes currently available."
  }
] as const;

export function collectionProducts(collection: typeof collections[number]) {
  return apparelProducts.filter(p => p.category.startsWith(collection.audience) && (collection.category === "All" || p.category.endsWith(collection.category)));
}
