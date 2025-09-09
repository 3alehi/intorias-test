"use client";
import React, { useState } from "react";

type ImgWithFallbackProps = {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc: string;
};

export default function ImgWithFallback({
  src,
  alt,
  className,
  fallbackSrc,
}: ImgWithFallbackProps) {
  const [imgSrc, setImgSrc] = useState(src);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={() => setImgSrc(fallbackSrc)}
    />
  );
}
