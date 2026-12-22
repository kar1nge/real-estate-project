import { Link } from "react-router-dom";
import AnimatedImage from "../ui/AnimatedImage";
import PropertyAreaBadge from "./PropertyAreaBadge";
import type { Property } from "../../types/property";

interface PropertyCardProps {
  property: Property;
  variant?: "showcase" | "featured" | "compact";
  size?: "wide" | "normal" | "medium";
  priority?: boolean;
}

function PropertyCard({ property, size = "normal", priority = false }: PropertyCardProps) {
  const image = property.images[0];
  const units = property.available_units === 0
    ? "Sold out"
    : property.available_units + (property.available_units === 1 ? " unit" : " units");
  const imageRatio = size === "wide"
    ? "aspect-[5/4] md:aspect-auto md:h-[clamp(15rem,23vw,21rem)]"
    : size === "medium" ? "aspect-[5/4] md:aspect-[1.7/1]" : "aspect-[5/4]";
  return (
    <Link
      to={"/properties/" + property.slug}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#dce5df] bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#42665B]"
    >
      <div className={"relative overflow-hidden bg-[#18352F] " + imageRatio}>
        {image?.image && (
          <AnimatedImage
            src={image.image}
            alt={image.alt_text || property.title}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            frameClassName="absolute inset-0"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transform-none"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10241e]/85 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-[#18352F]/80 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-sm sm:left-4 sm:top-4">
          {property.property_type.name}
        </span>
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 text-white sm:inset-x-5 sm:bottom-5">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/85">{property.location.name}</p>
            <h2 className="mt-1 text-xl font-light leading-tight sm:text-2xl">{property.title}</h2>
          </div>
          <PropertyAreaBadge property={property} />
        </div>
      </div>
      <div className="flex flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-2 px-4 py-4 sm:px-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.15em] text-[#42665B]">Starting from</p>
          <p className="mt-1 text-lg font-medium tracking-tight text-[#18352F] sm:text-xl">
            KSh {Number(property.starting_price).toLocaleString()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-neutral-600 sm:justify-end sm:text-sm">
          <span>{property.bedrooms} beds</span>
          <span>{property.bathrooms} baths</span>
          <span>{units}</span>
        </div>
      </div>
    </Link>
  );
}

export default PropertyCard;
