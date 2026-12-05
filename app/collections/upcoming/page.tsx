import ApparelProductCard from "@/components/ApparelProductCard";
import { apparelProducts } from "@/data/apparel";
import styles from "@/app/apparel/page.module.css";

export const metadata = {
  title: "Upcoming Apparel & Accessories | HKFitness",
  alternates: { canonical: "/collections/upcoming" },
};

export default function UpcomingCollection() {
  const previews = apparelProducts.filter(product => product.price === null);
  return <main>
    <header className={styles.intro}>
      <p className="eyebrow">Coming soon</p>
      <div><h1>Upcoming collection</h1><p>{previews.length} pieces · Photography and prices coming soon</p></div>
    </header>
    <section className={styles.collection} aria-label="Upcoming products">
      <div className={styles.grid}>
        {previews.map(product => <ApparelProductCard key={product.slug} product={product} />)}
      </div>
    </section>
  </main>;
}
