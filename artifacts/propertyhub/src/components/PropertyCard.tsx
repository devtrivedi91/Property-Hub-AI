import { useState } from "react";
import { Link } from "wouter";
import { Property } from "@workspace/api-client-react";
import { formatIndianCurrency, formatArea } from "@/lib/format";
import { MapPin, Bed, Maximize, Heart, Scale } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { addFavorite, removeFavorite, isFavorite, addCompare, isInCompare } from "@/lib/storage";

interface PropertyCardProps {
  property: Property;
  onRemoveFavorite?: () => void;
  isFavoriteView?: boolean;
}

export function PropertyCard({ property, onRemoveFavorite, isFavoriteView }: PropertyCardProps) {
  const [fav, setFav] = useState(() => isFavoriteView || isFavorite(property.id));
  const [compared, setCompared] = useState(() => isInCompare(property.id));

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    if (fav) {
      removeFavorite(property.id);
      setFav(false);
      toast.success("Removed from favorites");
      onRemoveFavorite?.();
    } else {
      addFavorite(property.id);
      setFav(true);
      toast.success("Saved to favorites");
    }
  };

  const toggleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (compared) {
      toast.info("Already in compare list. Visit the Compare page to manage.");
      return;
    }
    const added = addCompare(property.id);
    if (!added) {
      toast.error("You can compare up to 4 properties at a time.");
      return;
    }
    setCompared(true);
    toast.success("Added to compare");
  };

  return (
    <Link href={`/properties/${property.id}`} className="group block h-full">
      <div className="bg-card text-card-foreground rounded-xl border shadow-sm overflow-hidden hover:shadow-md transition-all h-full flex flex-col relative">
        {property.isFeatured && (
          <Badge className="absolute top-3 left-3 z-10 bg-amber-500 text-slate-900 hover:bg-amber-600 font-semibold border-none">
            Featured
          </Badge>
        )}
        <div className="absolute top-3 right-3 z-10 flex gap-2">
          <Button
            size="icon"
            variant="secondary"
            className="w-8 h-8 rounded-full bg-white/80 hover:bg-white backdrop-blur shadow-sm"
            onClick={toggleCompare}
          >
            <Scale className={`w-4 h-4 ${compared ? "text-amber-500" : "text-slate-600"}`} />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="w-8 h-8 rounded-full bg-white/80 hover:bg-white backdrop-blur shadow-sm"
            onClick={toggleFavorite}
          >
            <Heart className={`w-4 h-4 ${fav ? "fill-red-500 text-red-500" : "text-slate-600"}`} />
          </Button>
        </div>

        <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
          <img
            src={property.images?.[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        <div className="p-5 flex flex-col flex-grow">
          <div className="text-2xl font-serif font-semibold text-primary mb-1">
            {formatIndianCurrency(property.price)}
          </div>
          <h3 className="font-semibold text-lg line-clamp-1 mb-2">{property.title}</h3>

          <div className="flex items-center text-muted-foreground text-sm mb-4">
            <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
            <span className="line-clamp-1">{property.city}, {property.state}</span>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-auto pt-4 border-t">
            {property.bhk && (
              <div className="flex items-center gap-1.5">
                <Bed className="w-4 h-4" />
                <span>{property.bhk} BHK</span>
              </div>
            )}
            {property.carpetArea && (
              <div className="flex items-center gap-1.5">
                <Maximize className="w-4 h-4" />
                <span>{formatArea(property.carpetArea)}</span>
              </div>
            )}
            <Badge variant="outline" className="ml-auto bg-slate-50">
              {property.propertyType}
            </Badge>
          </div>
        </div>
      </div>
    </Link>
  );
}
