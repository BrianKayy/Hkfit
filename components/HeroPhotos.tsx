"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "@/app/page.module.css";

const photos = [
  { src: "/images/hk-gym-athlete.webp", alt: "Athlete in a black HKFitness jacket and shorts holding a dumbbell" },
  { src: "/images/hk-sunlit-friends.webp", alt: "Four friends in HKFitness sportswear beside a sunlit wall" },
];

export default function HeroPhotos() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setActive(index => (index + 1) % photos.length), 7000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className={styles.photograph}>
      {photos.map((photo, index) => <Image key={photo.src} src={photo.src} alt={photo.alt} fill
        sizes="(max-width: 700px) 100vw, 82vw" preload={index === 0}
        aria-hidden={index !== active} className={styles.heroPhoto} />)}
    </div>
  );
}
