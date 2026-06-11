import { useState, useEffect } from "react";
import { useListProperties } from "@workspace/api-client-react";
import { formatIndianCurrency, formatArea } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { X, CheckCircle2, Minus } from "lucide-react";
import { Link } from "wouter";
import { getCompare, removeCompare } from "@/lib/storage";

export default function Compare() {
  const [compareIds, setCompareIds] = useState<number[]>(() => getCompare());
  const { data: allProperties = [] } = useListProperties({ limit: 100 });

  useEffect(() => {
    const sync = () => setCompareIds(getCompare());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const properties = allProperties.filter(p => compareIds.includes(p.id));

  const handleRemove = (propertyId: number) => {
    removeCompare(propertyId);
    setCompareIds(getCompare());
  };

  if (properties.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-4xl text-center">
        <h1 className="text-3xl font-serif font-bold mb-4">Compare Properties</h1>
        <p className="text-muted-foreground mb-8">
          You haven't added any properties to compare yet. Click the compare icon on any listing.
        </p>
        <Button asChild size="lg">
          <Link href="/search">Browse Properties</Link>
        </Button>
      </div>
    );
  }

  const allAmenities = Array.from(new Set(properties.flatMap(p => p.amenities || []))).sort();

  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl overflow-x-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-serif font-bold">Compare Properties</h1>
        <p className="text-muted-foreground">{properties.length} / 4 selected</p>
      </div>

      <div className="min-w-[800px]">
        <table className="w-full text-left border-collapse bg-white shadow-sm rounded-xl overflow-hidden">
          <thead>
            <tr>
              <th className="w-48 p-4 border-b bg-slate-50 font-semibold text-slate-700 uppercase text-xs tracking-wider">Property</th>
              {properties.map(p => (
                <th key={p.id} className="p-4 border-b border-l w-64 align-top relative bg-white">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-6 w-6 rounded-full text-slate-400 hover:text-destructive hover:bg-red-50"
                    onClick={() => handleRemove(p.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  <Link href={`/properties/${p.id}`} className="block group pr-8">
                    <div className="aspect-video w-full rounded-lg overflow-hidden mb-3 bg-muted">
                      <img src={p.images?.[0]} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <h3 className="font-semibold text-primary group-hover:underline line-clamp-2 leading-tight">{p.title}</h3>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-4 border-b border-r bg-slate-50 font-medium text-slate-700">Price</td>
              {properties.map(p => (
                <td key={p.id} className="p-4 border-b border-r font-serif text-lg font-bold text-amber-600">
                  {formatIndianCurrency(p.price)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b border-r bg-slate-50 font-medium text-slate-700">Location</td>
              {properties.map(p => (
                <td key={p.id} className="p-4 border-b border-r text-slate-700">{p.city}, {p.state}</td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b border-r bg-slate-50 font-medium text-slate-700">Type</td>
              {properties.map(p => (
                <td key={p.id} className="p-4 border-b border-r text-slate-700">{p.propertyType}</td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b border-r bg-slate-50 font-medium text-slate-700">Bedrooms</td>
              {properties.map(p => (
                <td key={p.id} className="p-4 border-b border-r text-slate-700">
                  {p.bhk ? `${p.bhk} BHK` : <Minus className="w-4 h-4 text-slate-300" />}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b border-r bg-slate-50 font-medium text-slate-700">Carpet Area</td>
              {properties.map(p => (
                <td key={p.id} className="p-4 border-b border-r text-slate-700">
                  {p.carpetArea ? formatArea(p.carpetArea) : <Minus className="w-4 h-4 text-slate-300" />}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b border-r bg-slate-50 font-medium text-slate-700">Super Built-up</td>
              {properties.map(p => (
                <td key={p.id} className="p-4 border-b border-r text-slate-700">
                  {p.superBuiltArea ? formatArea(p.superBuiltArea) : <Minus className="w-4 h-4 text-slate-300" />}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b border-r bg-slate-50 font-medium text-slate-700">Furnishing</td>
              {properties.map(p => (
                <td key={p.id} className="p-4 border-b border-r text-slate-700">
                  {p.furnished || <Minus className="w-4 h-4 text-slate-300" />}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 border-b border-r bg-slate-50 font-medium text-slate-700">Parking</td>
              {properties.map(p => (
                <td key={p.id} className="p-4 border-b border-r text-slate-700">
                  {p.parking ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Minus className="w-4 h-4 text-slate-300" />}
                </td>
              ))}
            </tr>
            <tr>
              <td colSpan={properties.length + 1} className="p-4 border-b bg-slate-100 font-bold text-slate-800 uppercase text-xs tracking-wider">
                Amenities
              </td>
            </tr>
            {allAmenities.map(amenity => (
              <tr key={amenity}>
                <td className="p-4 border-b border-r bg-slate-50 text-sm font-medium text-slate-600">{amenity}</td>
                {properties.map(p => (
                  <td key={p.id} className="p-4 border-b border-r text-center">
                    {p.amenities?.includes(amenity)
                      ? <CheckCircle2 className="w-5 h-5 text-green-500 mx-auto" />
                      : <Minus className="w-5 h-5 text-slate-200 mx-auto" />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
