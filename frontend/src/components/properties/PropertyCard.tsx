import { Link } from "react-router-dom";
import AnimatedImage from "../ui/AnimatedImage";
import type { Property } from "../../types/property";

interface PropertyCardProps {
  property: Property;
  variant: "showcase" | "featured" | "compact" | "listing" | "tile" | "wide";
  priority?: boolean;
}

function PropertyCard({ property, variant, priority = false }: PropertyCardProps) {
  const image = property.images[0];
  const showcase = variant === "showcase";
  const units = property.available_units === 0
    ? "Sold out"
    : property.available_units + (property.available_units === 1 ? " Unit" : " Units");

  if (variant === "tile" || variant === "wide") {
    const wide = variant === "wide";
    return (
      <Link
        to={"/properties/" + property.slug}
        className={"group relative block h-full overflow-hidden rounded-[24px] border border-[#29483e] bg-[#18352F] text-white shadow-sm transition-transform duration-500 hover:scale-[1.015] focus-visible:scale-[1.015] motion-reduce:transform-none " +
          (wide ? "lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]" : "")}
      >
        <div className={wide ? "absolute inset-0 lg:relative" : "absolute inset-0"}>
          {image?.image && (
            <AnimatedImage
              src={image.image}
              alt={image.alt_text || property.title}
              loading="lazy"
              frameClassName="absolute inset-0"
              className="absolute inset-0 h-full w-full object-contain"
            />
          )}
          <div className={"pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10241e]/95 via-[#18352F]/25 to-transparent " + (wide ? "lg:hidden" : "")} />
          <span className="absolute left-4 top-4 z-20 rounded-full border border-white/30 bg-[#18352F]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] backdrop-blur-sm">
            {property.property_type.name}
          </span>
        </div>
        <div className={"absolute inset-x-4 bottom-4 z-20 " +
          (wide ? "lg:relative lg:inset-auto lg:flex lg:flex-col lg:justify-center lg:p-5 xl:p-6" : "")}>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#d5e7dd]">{property.location.name}</p>
          <h2 className="mt-1 text-xl font-light leading-tight xl:text-2xl">{property.title}</h2>
          <p className="mt-2 text-lg font-medium tracking-tight">{ "KSh " + Number(property.starting_price).toLocaleString() }</p>
          <p className="mt-1 text-xs text-white/80">{property.bedrooms} Beds · {property.bathrooms} Baths · {units}</p>
          {wide && <span className="mt-3 hidden w-fit rounded-full bg-[#d5e7dd] px-3 py-1.5 text-xs font-medium text-[#18352F] lg:inline-flex">View property →</span>}
        </div>
      </Link>
    );
  }
  if (variant === "listing") {
    return (
      <Link
        to={"/properties/" + property.slug}
        className="group relative block aspect-[5/4] min-h-[17rem] overflow-hidden rounded-[24px] border border-[#29483e] bg-[#18352F] text-white shadow-sm transition-transform duration-500 hover:scale-[1.015] focus-visible:scale-[1.015] motion-reduce:transform-none"
      >
        {image?.image && (
          <AnimatedImage
            src={image.image}
            alt={image.alt_text || property.title}
            loading="lazy"
            frameClassName="absolute inset-0"
            className="absolute inset-0 h-full w-full object-contain"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full border border-white/30 bg-[#18352F]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] backdrop-blur-sm">
          {property.property_type.name}
        </span>
        <div className="absolute inset-x-5 bottom-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-white/80">{property.location.name}</p>
          <h2 className="mt-1 text-xl font-light leading-tight sm:text-2xl">{property.title}</h2>
          <p className="mt-2 text-lg font-medium">KSh {Number(property.starting_price).toLocaleString()}</p>
          <p className="mt-1 text-xs text-white/80">{property.bedrooms} Beds · {property.bathrooms} Baths · {units}</p>
        </div>
      </Link>
    );
  }
  return (
    <Link
      to={"/properties/" + property.slug}
      className={"group relative rounded-[24px] border border-[#dce5df] shadow-sm transition-transform duration-500 hover:scale-[1.015] focus-visible:scale-[1.015] motion-reduce:transform-none " +
        (showcase ? "grid overflow-hidden bg-[#18352F] lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]" : "flex flex-col overflow-hidden bg-white")}
    >
      <div className="relative flex min-w-0 items-center bg-[#18352F]">
        {image?.image ? (
          <AnimatedImage
            src={image.image}
            alt={image.alt_text || property.title}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            frameClassName="w-full"
            className="block h-auto w-full"
          />
        ) : (
          <div className="aspect-[4/3] w-full bg-[#18352F]" />
        )}
        <span className="pointer-events-none absolute left-4 top-4 z-20 rounded-full border border-white/30 bg-[#18352F]/85 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur-sm sm:left-5 sm:top-5">
          {property.property_type.name}
        </span>
        <span className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-full bg-[#18352F]/85 px-3 py-1.5 text-xs text-white backdrop-blur-sm sm:bottom-5 sm:left-5">
          {property.location.name}
        </span>
      </div>
      <div className={"flex min-w-0 flex-1 flex-col justify-center " + (showcase ? "p-6 text-white sm:p-9 lg:p-10" : "p-4 text-neutral-950 sm:p-5")}>
        {showcase && <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.24em] text-[#b6d4c7]">Featured property</p>}
        <h2 className={"font-light leading-tight " + (showcase ? "text-3xl sm:text-4xl xl:text-5xl" : "text-xl sm:text-2xl")}>
          {property.title}
        </h2>
        <div className={"mt-3 border-t pt-3 " + (showcase ? "border-white/20" : "border-neutral-200")}>
          <p className={"text-[10px] uppercase tracking-[0.2em] " + (showcase ? "text-[#b6d4c7]" : "text-[#42665B]")}>Starting from</p>
          <p className={"mt-1 font-medium tracking-tight " + (showcase ? "text-2xl text-white sm:text-3xl" : "text-xl text-[#18352F]")}>
            KSh {Number(property.starting_price).toLocaleString()}
          </p>
        </div>
        <p className={"mt-2 text-sm " + (showcase ? "text-white/75" : "text-neutral-600")}>
          {property.bedrooms} Beds · {property.bathrooms} Baths · {units}
        </p>
        <span className={"mt-3 inline-flex w-fit items-center gap-3 rounded-full px-4 py-2 text-xs font-medium transition-colors " + (showcase ? "bg-[#d5e7dd] text-[#18352F] group-hover:bg-white" : "bg-[#18352F] text-white group-hover:bg-[#31594c]")}>
          View property <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  );
}

export default PropertyCard;