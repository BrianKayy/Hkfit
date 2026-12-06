import Image from "next/image";
import Link from "next/link";
import ArrowIcon from "@/components/ArrowIcon";
import ApparelProductCard from "@/components/ApparelProductCard";
import { apparelProducts } from "@/data/apparel";
import styles from "./page.module.css";

export const metadata = {
  title: "Gym Wear & Activewear in Dubai & UAE | HKFitness",
  description: "Explore HKFitness gym wear, seamless activewear sets, leggings and men’s separates. Sizes vary by style. UAE delivery within 3 days. Performance in every thread.",
  alternates: { canonical: "/" },
};

const collections = [
  { audience: "Women", title: "Women’s activewear", slug: "womens-activewear", featuredPreviews: ["h001-jacket", "h001-sports-bra", "h001-leggings"] },
  { audience: "Men", title: "Men’s activewear", slug: "mens-activewear", featuredPreviews: ["3181-jacket", "3181-pants"] },
];

export default function Home() {
  const previews = apparelProducts.filter(product => product.upcoming);
  const firstLook = previews.filter(product => ["x03-jacket", "x03-sports-bra", "x03-leggings"].includes(product.slug));
  return <main className={styles.store}>
    <section className={styles.campaign} aria-labelledby="campaign-title">
      <div className={styles.photograph}>
        <Image src="/images/hk-headband-campaign.webp" fill sizes="(max-width: 700px) 100vw, 82vw" preload alt="Two athletes in a gym, one in a burgundy set and the other in a teal shirt, charcoal shorts and a white HK headband" />
      </div>
      <div className={styles.cover}>
        <h1 id="campaign-title">
          <span className={styles.word}>Performance</span>{" "}
          <em>
            <span className={styles.word}>in</span>{" "}
            <span className={styles.word}>every</span>{" "}
            <span className={styles.word}>thread.</span>
          </em>
        </h1>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/apparel">Shop the collection <ArrowIcon direction="right" /></Link>
        </div>
      </div>
    </section>
    {collections.map(({ audience, title, slug, featuredPreviews }) => {
      const products = apparelProducts.filter(product =>
        product.category.startsWith(`${audience} /`) && (!product.upcoming || featuredPreviews.includes(product.slug))
      );
      if (!products.length) return null;
      return <section key={slug} className={styles.editorial} aria-labelledby={slug}>
        <div className={styles.heading}>
          <h2 id={slug}>{title}</h2>
          <Link href={`/collections/${slug}`} aria-label={`View all ${title.toLowerCase()}`}>View all <ArrowIcon /></Link>
        </div>
        <div className={styles.products}>
          {products.map(product => <ApparelProductCard key={product.slug} product={product}
            sizes="(max-width: 700px) 45vw, 30vw" />)}
        </div>
      </section>;
    })}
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

