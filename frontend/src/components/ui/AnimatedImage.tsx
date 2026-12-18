import { useState, type ImgHTMLAttributes } from "react";

interface AnimatedImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "onLoad" | "onError"> {
  frameClassName?: string;
  fitWithBackdrop?: boolean;
}

function AnimatedImage({
  src,
  alt,
  className = "",
  frameClassName = "",
  fitWithBackdrop = false,
  loading = "lazy",
  decoding = "async",
  fetchPriority = "auto",
  ...imageProps
}: AnimatedImageProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | undefined>();
  const [failedSrc, setFailedSrc] = useState<string | undefined>();
  const isSettled = Boolean(src) && (loadedSrc === src || failedSrc === src);
  const framePosition = frameClassName.split(/\s+/).includes("absolute")
    ? ""
    : "relative";
  const imagePosition = className.split(/\s+/).includes("absolute")
    ? ""
    : "relative";

  return (
    <span
      className={`isolate block overflow-hidden ${framePosition} ${frameClassName}`}
    >
      {fitWithBackdrop && src && loadedSrc === src && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full scale-[1.35] object-cover opacity-[0.45] blur-xl"
        />
      )}
      {(!fitWithBackdrop || loadedSrc !== src || !src) && (
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-[#18352F] via-[#244E45] to-[#18352F] ${
          isSettled ? "" : "animate-pulse"
        }`}
      />
      )}
      <img
        {...imageProps}
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        onLoad={() => setLoadedSrc(src)}
        onError={() => setFailedSrc(src)}
        className={`${imagePosition} z-10 ${className}`}
      />
    </span>
  );
}

export default AnimatedImage;
