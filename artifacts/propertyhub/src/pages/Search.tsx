import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useListProperties } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal, Loader2, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";

export default function SearchPage() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [filters, setFilters] = useState({
    query: searchParams.get('query') || "",
    city: searchParams.get('city') || "all",
    propertyType: "all",
    minPrice: 0,
    maxPrice: 100000000,
    bhk: "all",
    furnished: "all",
  });

  const { data: properties = [], isLoading } = useListProperties({
    query: filters.query || undefined,
    city: filters.city !== "all" ? filters.city : undefined,
    propertyType: filters.propertyType !== "all" ? filters.propertyType : undefined,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice < 100000000 ? filters.maxPrice : undefined,
    bhk: filters.bhk !== "all" ? parseInt(filters.bhk) : undefined,
    furnished: filters.furnished !== "all" ? filters.furnished : undefined,
  });

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      query: "",
      city: "all",
      propertyType: "all",
      minPrice: 0,
      maxPrice: 100000000,
      bhk: "all",
      furnished: "all",
    });
  };

  const FilterContent = () => (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5" /> Filters
        </h3>
        <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground hover:text-foreground">
          Clear all
        </Button>
      </div>

      <div className="space-y-4">
        <Label>Search</Label>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search keywords..." 
            className="pl-9"
            value={filters.query}
            onChange={(e) => handleFilterChange('query', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        <Label>City</Label>
        <Select value={filters.city} onValueChange={(val) => handleFilterChange('city', val)}>
          <SelectTrigger>
            <SelectValue placeholder="Any City" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any City</SelectItem>
            <SelectItem value="Mumbai">Mumbai</SelectItem>
            <SelectItem value="Delhi">Delhi</SelectItem>
            <SelectItem value="Bangalore">Bangalore</SelectItem>
            <SelectItem value="Pune">Pune</SelectItem>
            <SelectItem value="Hyderabad">Hyderabad</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <Label>Property Type</Label>
        <Select value={filters.propertyType} onValueChange={(val) => handleFilterChange('propertyType', val)}>
          <SelectTrigger>
            <SelectValue placeholder="Any Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any Type</SelectItem>
            <SelectItem value="Apartment">Apartment</SelectItem>
            <SelectItem value="Villa">Villa</SelectItem>
            <SelectItem value="Plot">Plot</SelectItem>
            <SelectItem value="Office">Office</SelectItem>
            <SelectItem value="Shop">Shop</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Label>Max Price: {filters.maxPrice >= 100000000 ? "Any" : `₹${(filters.maxPrice/10000000).toFixed(1)} Cr`}</Label>
        </div>
        <Slider 
          value={[filters.maxPrice]} 
          max={100000000} 
          step={5000000}
          onValueChange={(vals) => handleFilterChange('maxPrice', vals[0])}
          className="py-4"
        />
      </div>

      <div className="space-y-4">
        <Label>Bedrooms (BHK)</Label>
        <RadioGroup value={filters.bhk} onValueChange={(val) => handleFilterChange('bhk', val)} className="flex gap-4">
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="all" id="bhk-all" />
            <Label htmlFor="bhk-all">Any</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="2" id="bhk-2" />
            <Label htmlFor="bhk-2">2+</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="3" id="bhk-3" />
            <Label htmlFor="bhk-3">3+</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="4" id="bhk-4" />
            <Label htmlFor="bhk-4">4+</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-4">
        <Label>Furnishing</Label>
        <RadioGroup value={filters.furnished} onValueChange={(val) => handleFilterChange('furnished', val)} className="flex flex-col gap-3">
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="all" id="furn-all" />
            <Label htmlFor="furn-all">Any</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Fully Furnished" id="furn-full" />
            <Label htmlFor="furn-full">Fully Furnished</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Semi Furnished" id="furn-semi" />
            <Label htmlFor="furn-semi">Semi Furnished</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Unfurnished" id="furn-un" />
            <Label htmlFor="furn-un">Unfurnished</Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Mobile Filter Button */}
        <div className="lg:hidden flex justify-between items-center mb-4">
          <h1 className="text-2xl font-serif font-bold">Search Properties</h1>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline"><SlidersHorizontal className="w-4 h-4 mr-2" /> Filters</Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] overflow-y-auto">
              <FilterContent />
            </SheetContent>
          </Sheet>
        </div>

        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 border-r pr-8 pb-8">
          <div className="sticky top-24">
            <FilterContent />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-h-[500px]">
          <div className="hidden lg:flex justify-between items-center mb-6">
            <h1 className="text-3xl font-serif font-bold">Search Properties</h1>
            <div className="text-muted-foreground text-sm font-medium">
              {properties.length} results found
            </div>
          </div>
          
          <div className="lg:hidden text-muted-foreground text-sm font-medium mb-6">
            {properties.length} results found
          </div>

          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : properties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {properties.map(property => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center border border-dashed rounded-xl bg-slate-50">
              <div className="bg-slate-100 p-3 rounded-full mb-4">
                <Search className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No properties found</h3>
              <p className="text-muted-foreground max-w-sm">
                We couldn't find any properties matching your current filters. Try adjusting your search criteria.
              </p>
              <Button variant="outline" className="mt-4" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
