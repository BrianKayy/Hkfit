import Image from "next/image";
import Link from "next/link";
import ArrowIcon from "@/components/ArrowIcon";
import ProductMedia from "@/components/ProductMedia";
import { apparelProducts } from "@/data/apparel";
import styles from "./page.module.css";

export const metadata = {
  title: "Gym Wear & Activewear in Dubai & UAE | HKFitness",
  description: "Explore HKFitness gym wear, seamless activewear sets, leggings and men’s separates. Sizes vary by style. UAE delivery within 3 days. Performance in every thread.",
  alternates: { canonical: "/" },
};

const edits = [
  { name: "Women’s activewear", slug: "womens-activewear", cover: "womens-high-waisted-v-flare-leggings" },
  { name: "Men’s activewear", slug: "mens-activewear", cover: "mens-lightweight-two-piece-athletic-set" },
];

export default function Home() {
  const previews = apparelProducts.filter(product => product.upcoming);
  const firstLook = previews.filter(product => ["x03-jacket", "x03-sports-bra", "x03-leggings"].includes(product.slug));
  return <main className={styles.store}>
    <section className={styles.campaign} aria-labelledby="campaign-title">
      <div className={styles.photograph}>
        <Image src="/images/hk-gym-campaign.webp" fill sizes="(max-width: 700px) 100vw, 82vw" preload alt="Two models in a gym wearing a burgundy HKFitness set, teal shirt, charcoal shorts and matching logo socks" />
      </div>
      <div className={styles.cover}>
        <h1 id="campaign-title">Performance <em>in every thread.</em></h1>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/apparel">Shop the collection <ArrowIcon direction="right" /></Link>
        </div>
      </div>
    </section>
    <section className={styles.editorial} aria-labelledby="edit-title">
      <div className={styles.heading}><h2 id="edit-title">The collections</h2><Link href="/apparel">All apparel <ArrowIcon /></Link></div>
      <div className={styles.edits}>{edits.map(edit => {
        const product = apparelProducts.find(piece => piece.slug === edit.cover);
        return <Link href={`/collections/${edit.slug}`} key={edit.slug} className={styles.edit}>
          <div className={styles.portrait}><ProductMedia src={product?.images[0]} alt={product?.name ?? edit.name} sizes="(max-width: 600px) 90vw, 47vw" /></div>
          <div className={styles.caption}><h3>{edit.name}</h3><span><ArrowIcon /></span></div>
        </Link>;
      })}</div>
    </section>
    <section className={styles.preview} aria-labelledby="preview-title">
      <div><p className={styles.kicker}>Collection preview</p><h2 id="preview-title">The X03 <br />separates</h2>
        <p>One colour palette. Three pieces to choose individually.</p>
        <Link className={styles.secondary} href="/collections/upcoming">Explore all {previews.length} previews <ArrowIcon /></Link>
      </div>
      <div>{firstLook.map(product => <Link className={styles.line} key={product.slug} href={`/apparel/${product.slug}`}>
        <div><h3>{product.name}</h3><small>{product.sizes.join(" / ")}</small></div>
        <div className={styles.swatches} aria-label={product.colors.map(c => c.label).join(", ")}>{product.colors.map(c => <i key={c.label} style={{backgroundColor: c.value}} />)}</div>
        <ArrowIcon />
      </Link>)}</div>
    </section>
    <aside className={styles.delivery}><span>UAE delivery within 3 days</span><Link href="/contact">Delivery enquiries <ArrowIcon /></Link></aside>
  </main>;
}

