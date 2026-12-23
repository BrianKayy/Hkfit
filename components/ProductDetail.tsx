"use client";

import { availabilityLabels } from "@/lib/availability";
import { storeEmail } from "@/lib/store-email";
import ArrowIcon from "@/components/ArrowIcon";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ApparelProduct } from "@/data/apparel";
import ProductGallery from "./ProductGallery";
import AddToCartButton from "./AddToCartButton";
import { listedProduct, useListings } from "./CatalogProvider";
import styles from "./ProductDetail.module.css";

export default function ProductDetail({ product: base }: { product: ApparelProduct }) {
  const listing = useListings()[base.slug];
  const product = listedProduct(base, listing);
  const [color, setColor] = useState(product.colors[0]?.label ?? "");
  const [chosenSize, setSize] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const selectedColor = product.colors.find(c => c.label === color);
  const size = product.sizes.includes(chosenSize) ? chosenSize : "";
  const canAdd = Boolean(color && size);

  return <section className={styles.product}>
    <ProductGallery key={color} name={color ? `${product.name} in ${color}` : product.name}
      images={selectedColor ? selectedColor.images ?? [] : product.images} />
    <div className={styles.details}>
      <p className="eyebrow">{product.category} / The new collection</p>
      <h1>{product.name}</h1>
      {(product.price || product.upcoming) && <p className={styles.price}>{product.price ?? "Price coming soon"}</p>}
      <p className={styles.description}>{product.description}</p>
      {product.setSlug && <Link className={styles.setLink} href={`/apparel/${product.setSlug}`}>Shop the complete set <ArrowIcon /></Link>}
      {product.pieces && <div className={styles.pieces}><p>Shop the pieces individually</p>
        {product.pieces.map(piece => <Link key={piece.slug} href={`/apparel/${piece.slug}`}>{piece.name}</Link>)}
      </div>}
      <fieldset className={styles.fieldset}>
        <legend>Colour <span>{color || "Details coming soon"}</span></legend>
        <div className={styles.colors}>
          {product.colors.map(c => <button key={c.label} type="button" aria-label={`Select ${c.label}`} aria-pressed={color === c.label} onClick={() => setColor(c.label)}>
            {c.image ? <Image src={c.image} alt="" width={52} height={65} sizes="52px" /> : <i style={{ backgroundColor: c.value }} />}
            <span>{c.label}</span>
          </button>)}
        </div>
        {!product.colors.length && <p className={styles.notice}>Colour options will be added with the product photography.</p>}
      </fieldset>
      {product.sizes.length > 0 && <fieldset className={styles.fieldset} aria-describedby={sizeError ? "size-error" : undefined}>
        <legend>Size <span>{size || "Select your size"}</span></legend>
        <div className={styles.sizes}>{product.sizes.map(s => <button key={s} type="button" aria-label={`Size ${s}`} aria-pressed={size === s} onClick={() => { setSize(s); setSizeError(false); }}>{s}</button>)}</div>
      </fieldset>}
      {sizeError && <p className={styles.notice} id="size-error" role="alert">Please select a size above.</p>}
      <div className={styles.purchase}>
        {listing?.availability && !listing.sold_out && <p>{availabilityLabels[listing.availability]}</p>}
        {listing?.sold_out ? <p>{availabilityLabels[listing.availability ?? "sold_out"]}</p> : product.pieces && !product.price ? <a className={styles.setLink} href={`mailto:${storeEmail}?subject=${encodeURIComponent(product.name + " price enquiry")}&body=${encodeURIComponent([product.name, color, size].filter(Boolean).join(" / "))}`}>Enquire about the set price <ArrowIcon /></a>
          : listing?.sizes?.length === 0 ? <p>No sizes available</p> : product.upcoming ? <p>Coming soon</p> : canAdd ? <AddToCartButton item={{ slug: product.slug, name: product.name, price: product.price, image: selectedColor?.image ?? product.images[0] ?? "", color, size }} /> : <button type="button" disabled={!color} onClick={() => setSizeError(true)}>{color ? "Select a size" : "Coming soon"}<span>+</span></button>}
      </div>
      <p className={styles.help}>Unsure about your fit? <Link href="/contact">Ask us <ArrowIcon /></Link></p>
      <div className={styles.accordions}>
        <details open><summary>What’s included <span>+</span></summary><p>{product.includes}</p></details>
        <details><summary>Size & colour <span>+</span></summary><p>{product.sizes.length ? "Sizes: " + product.sizes.join(", ") + "." : "Sizing details to follow."} Colours may appear slightly different across screens.</p></details>
        <details><summary>Delivery & assistance <span>+</span></summary><p>Delivery across the UAE takes a maximum of 3 days. Contact our team for delivery charges and ordering assistance. <Link href="/contact">Get in touch <ArrowIcon /></Link></p></details>
      </div>
    </div>
  </section>;
}
