"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { carouselIndex } from "./carousel-index.mjs";

export type Slide = { src: string; alt: string; caption: string };

export function Carousel({ slides }: { slides: Slide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setActive((value) => (value + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const move = (step: number) => setActive(carouselIndex(active, step, slides.length));

  return (
    <div className="carousel">
      <figure>
        <Image src={slides[active].src} alt={slides[active].alt} width={900} height={650} priority={active === 0} />
        <figcaption>{slides[active].caption}</figcaption>
      </figure>
      <div className="carousel-controls">
        <button onClick={() => move(-1)} aria-label="Previous image">[ PREV ]</button>
        <span>{String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
        <button onClick={() => setPaused(!paused)}>{paused ? "[ PLAY ]" : "[ PAUSE ]"}</button>
        <button onClick={() => move(1)} aria-label="Next image">[ NEXT ]</button>
      </div>
    </div>
  );
}
