import Collection from "@/components/Collection";
import styles from "./page.module.css";
export const metadata = { title: "Activewear for Women & Men | HKFitness", description: "Explore HKFitness activewear sets, leggings, pants and upcoming separates. See each style for sizes and colours. Performance in every thread.", alternates: { canonical: "/apparel" } };
export default async function ApparelPage({ searchParams }: { searchParams: Promise<{ collection?: string }> }) {
  const params = await searchParams;
  const collection = ["Women","Men"].includes(params.collection ?? "") ? params.collection! : "All";
  return <main><header className={styles.intro}><p className="eyebrow">HKFitness apparel</p><div><h1>{collection === "All" ? "The apparel collection" : `${collection}’s activewear`}</h1><p>Sets, separates and accessories.<br />Browse the collection or find a specific piece.</p></div></header><Collection key={collection} collection={collection} /></main>;
}
