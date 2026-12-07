"use client";

import ArrowIcon from "@/components/ArrowIcon";
import { useState } from "react";
import ProductMedia from "./ProductMedia";
import styles from "./ProductGallery.module.css";

type Props = {
  name: string;
  images: string[];
};

export default function ProductGallery({ name, images }: Props) {
  const [index, select] = useState(0);
  const count = images.length;
  return <div className={styles.gallery}>
    <div className={styles.primary}>
      <ProductMedia src={images[index]} alt={count ? `${name}, view ${index + 1}` : name} sizes="(max-width: 860px) 100vw, 55vw" eager />
      {count > 0 && <span className={styles.count} aria-live="polite">{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>}
      {count > 1 && <div className={styles.navigation}>
        <button type="button" onClick={() => select((index - 1 + count) % count)} aria-label="Previous product image"><ArrowIcon direction="left" /></button>
        <button type="button" onClick={() => select((index + 1) % count)} aria-label="Next product image"><ArrowIcon direction="right" /></button>
      </div>}
    </div>
    {count > 0 && <div className={styles.thumbnails} role="group" aria-label={`${name} photos`}>
      {images.map((src, i) => <button key={src} type="button" aria-label={`View ${name}, image ${i + 1}`} aria-pressed={index === i} onClick={() => select(i)}>
        <ProductMedia src={src} alt="" sizes="68px" />
      </button>)}
    </div>}
  </div>;
}
