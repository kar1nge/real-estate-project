import type { ReactNode } from "react";

export default function ImageGlassBadge({
  children,
  className = "",
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <span aria-label={label} className={`relative inline-block shrink-0 ${className}`}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] border border-white/35 bg-white/10 shadow-sm backdrop-blur-md"
      />
      <span className="relative block text-white mix-blend-difference">{children}</span>
    </span>
  );
}
