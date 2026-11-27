"use client";

import { useEffect, useRef, useState } from "react";

export function SkeletonImage({
  src,
  alt = "",
  className = "",
  skeletonClassName = "",
  onLoad,
  onError,
  ...props
}) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setLoaded(Boolean(imgRef.current?.complete && imgRef.current?.naturalWidth > 0));
  }, [src]);

  return (
    <>
      {!loaded && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 animate-pulse bg-muted ${skeletonClassName}`}
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        onError={(e) => {
          setLoaded(true);
          onError?.(e);
        }}
        className={`${className} transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        {...props}
      />
    </>
  );
}

export function AnimePoster({
  src,
  alt = "",
  blurClassName = "blur-md",
  maskImage,
  hoverZoom = true,
}) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setLoaded(Boolean(imgRef.current?.complete && imgRef.current?.naturalWidth > 0));
  }, [src]);

  return (
    <>
      {!loaded && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-pulse bg-muted"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`absolute inset-0 h-full w-full scale-[1.01] object-cover transition-[transform,scale,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${hoverZoom ? "group-hover:scale-105" : ""} ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full scale-110 transform-gpu object-cover transition-[transform,scale,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${hoverZoom ? "group-hover:scale-[1.14]" : ""} ${blurClassName} ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        style={
          maskImage
            ? { maskImage, WebkitMaskImage: maskImage }
            : undefined
        }
      />
    </>
  );
}
