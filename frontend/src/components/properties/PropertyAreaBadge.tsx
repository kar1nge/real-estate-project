import type { Property } from "../../types/property";

const units = {
  sqft: { short: "ft²", name: "square feet" },
  sqm: { short: "m²", name: "square metres" },
  acre: { short: "acres", name: "acres" },
  ha: { short: "ha", name: "hectares" },
};

export default function PropertyAreaBadge({ property }: { property: Property }) {
  const area = Number(property.area);
  if (!Number.isFinite(area) || area <= 0) return null;
  const unit = units[property.area_unit ?? "sqft"];
  if (!unit) return null;
  const formatted = area.toLocaleString("en-KE", { maximumFractionDigits: 2 });
  return (
    <span
      aria-label={`Property area: ${formatted} ${unit.name}`}
      className="shrink-0 rounded-xl border border-white/35 bg-[#18352F] px-3 py-2 text-right text-white shadow-md sm:px-4"
    >
      <span className="block text-[9px] font-medium uppercase tracking-[0.15em] text-white/80">Area</span>
      <span className="block text-base font-semibold leading-tight tabular-nums sm:text-lg">{formatted} <span className="text-xs font-medium sm:text-sm">{unit.short}</span></span>
    </span>
  );
}
