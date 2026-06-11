import { useState, useEffect } from "react";
import { useListProperties } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";
import { Heart } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { getFavorites } from "@/lib/storage";

export default function Favorites() {
  const [favIds, setFavIds] = useState<number[]>(() => getFavorites());
  const { data: allProperties = [] } = useListProperties({ limit: 100 });

  useEffect(() => {
    const handleStorage = () => setFavIds(getFavorites());
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const favoriteProperties = allProperties.filter(p => favIds.includes(p.id));

  const handleRemove = (propertyId: number) => {
    setFavIds(getFavorites().filter(id => id !== propertyId));
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl">
      <div className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-serif font-bold flex items-center gap-3">
          <Heart className="w-8 h-8 text-red-500 fill-red-500" />
          My Saved Properties
        </h1>
        <p className="text-muted-foreground mt-2">
          {favIds.length > 0
            ? `${favIds.length} propert${favIds.length === 1 ? "y" : "ies"} saved`
            : "Manage and review your shortlisted properties."}
        </p>
      </div>

      {favoriteProperties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {favoriteProperties.map(property => (
            <PropertyCard
              key={property.id}
              property={property}
              isFavoriteView={true}
              onRemoveFavorite={() => handleRemove(property.id)}
            />
          ))}
        </div>
      ) : (
        <div className="h-[40vh] flex flex-col items-center justify-center text-center bg-slate-50 rounded-xl border border-dashed">
          <div className="bg-white p-4 rounded-full shadow-sm mb-4">
            <Heart className="w-8 h-8 text-slate-300" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No saved properties</h2>
          <p className="text-muted-foreground mb-6 max-w-md">
            Browse our collection and click the heart icon on any property to save it here.
          </p>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/search">Explore Properties</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
