import ArrowIcon from "@/components/ArrowIcon";
import Image from "next/image";
import Link from "next/link";
import ApparelProductCard from "@/components/ApparelProductCard";
import ProductMedia from "@/components/ProductMedia";
import { apparelProducts } from "@/data/apparel";
import styles from "./page.module.css";
export const metadata = { title: "Gym Wear & Activewear in Dubai & UAE | HKFitness", description: "Explore HKFitness gym wear, seamless activewear sets, leggings and men’s separates. Sizes vary by style. UAE delivery within 3 days. Performance in every thread.", alternates: { canonical: "/" } };

export default function Home() {
  const women = apparelProducts[2];
  const men = apparelProducts.find(p => p.slug === "mens-lightweight-two-piece-athletic-set")!;
  const previews = apparelProducts.filter(product => product.price === null);
  const featured = ["x03-jacket", "x03-sports-bra", "x03-leggings", "3181-jacket"];
  const edit = previews.filter(product => featured.includes(product.slug));
  return <main>
    <section className={styles.hero} aria-labelledby="campaign-title">
      <Image src="/images/hk-campaign.jpeg" alt="Two models wearing the HK Fitness collection in sunlight" fill loading="eager" fetchPriority="high" sizes="100vw" />
      <div className={styles.shade} />
      <div className={styles.heroContent}>
        <p className="eyebrow">HK Fitness / Collection 2026</p>
        <h1 id="campaign-title">Performance<br />in every thread</h1>
        <div className={styles.heroBottom}><p>Upcoming apparel and accessories.<br />{previews.length} pieces to preview.</p><Link href="/collections/upcoming">Preview the new collection <span><ArrowIcon /></span></Link></div>
      </div>
      <span className={styles.index}>01 — THE EVERYDAY SERIES</span>
    </section>
    <div className={styles.collectionNav}><span>Performance in every thread</span><Link href="/collections/womens-activewear">Women <ArrowIcon /></Link><Link href="/collections/mens-activewear">Men <ArrowIcon /></Link><Link href="/apparel">All pieces <ArrowIcon /></Link></div>
    <section className={styles.edit}>
      <div className={styles.heading}><div><p className="eyebrow">Coming soon</p><h2>Preview the collection.</h2></div><Link className="text-link" href="/collections/upcoming">View all {previews.length} previews <ArrowIcon /></Link></div>
      <div className={styles.grid}>{edit.map(p => <ApparelProductCard key={p.slug} product={p} />)}</div>
    </section>
    <section className={styles.collections} aria-label="Shop collections">
      {[{product:women,title:"The women's edit.",collection:"Women",number:"01"},{product:men,title:"The men's edit.",collection:"Men",number:"02"}].map(({product,title,collection,number}) => <Link href={`/collections/${collection === "Women" ? "womens" : "mens"}-activewear`} key={collection}>
        <div className={styles.collectionImage}><ProductMedia src={product.images[0]} alt={title} sizes="(max-width:700px) 100vw, 50vw" /><span>{number} / THE COLLECTION</span></div>
        <div className={styles.collectionTitle}><h2>{title}</h2><span>Discover <ArrowIcon /></span></div>
      </Link>)}
    </section>
    <section className={styles.statement}><p className="eyebrow">The HK point of view</p><h2>Performance<br /><span>in every thread</span></h2><div><p>A considered wardrobe begins with pieces you want to wear again. Clean silhouettes, a confident palette, and room to make it your own.</p><Link className="text-link" href="/about">Inside HK Fitness <ArrowIcon /></Link></div></section>
    <section className={styles.service}><div><span>01</span><h3>A complete wardrobe</h3><p>Discover {apparelProducts.length} pieces for your everyday rotation.</p></div><div><span>02</span><h3>Find your fit</h3><p>See each piece for its size range.</p></div><div><span>03</span><h3>UAE delivery</h3><p>Across the UAE within a maximum of 3 days. <Link href="/contact">Ask about delivery <ArrowIcon /></Link></p></div></section>
  </main>;
}
