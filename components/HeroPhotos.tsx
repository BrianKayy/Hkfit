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
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setActive(index => (index + 1) % photos.length), 7000);
    return () => window.clearInterval(timer);
  }, [playing]);

  return <>
    <div className={styles.photograph}>
      {photos.map((photo, index) => <Image key={photo.src} src={photo.src} alt={photo.alt} fill
        sizes="(max-width: 700px) 100vw, 82vw" preload={index === 0}
        aria-hidden={index !== active} className={styles.heroPhoto} />)}
    </div>
    <button type="button" className={styles.playback} onClick={() => setPlaying(value => !value)}
      aria-label={playing ? "Pause hero slideshow" : "Play hero slideshow"}>
      <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
        {playing ? <path d="M5 3h3v14H5zm7 0h3v14h-3z" /> : <path d="M5 3l12 7-12 7z" />}
      </svg>
    </button>
  </>;
}
