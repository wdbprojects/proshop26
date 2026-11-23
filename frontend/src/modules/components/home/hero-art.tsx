"use client";

import Image from "next/image";
import { useState } from "react";

const HERO_ART_SRC = "/new-hero-art2.png";

// decorative picture, if the file isn't there yet, render nothing
const HeroArt = () => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Image
      src={HERO_ART_SRC}
      alt=""
      fill
      sizes="50vw"
      loading="eager"
      className="object-contain object-bottom-right"
      onError={() => setFailed(true)}
    />
  );
};

export default HeroArt;
