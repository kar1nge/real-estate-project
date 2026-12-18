import { Link } from "react-router-dom";
import AnimatedImage from "../ui/AnimatedImage";
import type { Property } from "../../types/property";

interface PropertyCardProps {
  property: Property;
  variant: "showcase" | "featured" | "compact";
  priority?: boolean;
}

function PropertyCard({ property, variant, priority = false }: PropertyCardProps) {
  const image = property.images[0];
  const units = property.available_units === 0
    ? "Sold out"
    : `${property.available_units} ${property.available_units === 1 ? "Unit" : "Units"}`;

  return (
    <Link
      to={`/properties/${property.slug}`}
      className="group relative block h-full rounded-[24px] border border-neutral-200 bg-white shadow-sm transition-transform duration-500 hover:scale-[1.015] focus-visible:scale-[1.015] motion-reduce:transform-none"
    >
      <div className="overflow-hidden rounded-t-[23px] bg-[#18352F]">
        {image?.image ? (
          <AnimatedImage
            src={image.image}
            alt={image.alt_text || property.title}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            className="block h-auto w-full"
          />
        ) : (
          <div className="aspect-[4/3] bg-[#18352F]" />
        )}
      </div>
      <div className={variant === "showcase" ? "p-6 sm:p-8" : "p-4 sm:p-5"}>
        <p className="text-xs uppercase tracking-[0.18em] text-[#42665B]">
          {property.property_type.name} · {property.location.name}
        </p>
        <h2 className={`mt-2 font-light text-neutral-950 ${variant === "showcase" ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>
          {property.title}
        </h2>
        <p className="mt-2 text-lg text-neutral-900">
          KSh {Number(property.starting_price).toLocaleString()}
        </p>
        <p className="mt-1 text-sm text-neutral-600">
          {property.bedrooms} Beds · {property.bathrooms} Baths · {units}
        </p>
        <span className="mt-4 inline-block text-xs uppercase tracking-[0.15em] text-[#42665B]">
          View property →
        </span>
      </div>
    </Link>
  );
}

export default PropertyCard;