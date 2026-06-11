import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PropertyCard } from "@/components/PropertyCard";
import { useGetFeaturedProperties, useGetPropertyStats } from "@workspace/api-client-react";
import { Search, MapPin, Building, Activity, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: featured = [], isLoading: isLoadingFeatured } = useGetFeaturedProperties();
  const { data: stats } = useGetPropertyStats();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?query=${encodeURIComponent(searchQuery)}`);
    } else {
      setLocation('/search');
    }
  };

  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai'];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-slate-900">
          <img 
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2000" 
            alt="Luxury home" 
            className="w-full h-full object-cover opacity-40 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-white leading-tight mb-6">
              Discover Your <span className="text-amber-500 italic">Perfect</span> Home
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
              India's premium enterprise real estate platform. Combining luxury listings with intelligent AI consultation.
            </p>
            
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row w-full max-w-2xl mx-auto bg-white p-2 rounded-xl sm:rounded-full shadow-2xl gap-2">
              <div className="flex-1 flex items-center pl-4 pr-2">
                <Search className="w-5 h-5 text-slate-400 mr-2" />
                <Input 
                  type="text" 
                  placeholder="Search by city, neighborhood, or property type..." 
                  className="border-0 focus-visible:ring-0 shadow-none text-lg px-0"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="rounded-lg sm:rounded-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold px-8 h-12 text-md">
                Search
              </Button>
            </form>
            
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {cities.slice(0, 4).map(city => (
                <Button 
                  key={city} 
                  variant="outline" 
                  className="rounded-full bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white backdrop-blur-md"
                  onClick={() => setLocation(`/search?city=${city}`)}
                >
                  <MapPin className="w-3.5 h-3.5 mr-1.5 opacity-70" />
                  {city}
                </Button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/10">
            <div className="text-center px-4">
              <p className="text-4xl font-serif font-bold text-amber-500 mb-2">{stats?.totalProperties || '1,200'}+</p>
              <p className="text-sm text-slate-300 font-medium uppercase tracking-wider">Premium Listings</p>
            </div>
            <div className="text-center px-4">
              <p className="text-4xl font-serif font-bold text-amber-500 mb-2">{stats?.totalCities || '15'}+</p>
              <p className="text-sm text-slate-300 font-medium uppercase tracking-wider">Cities Covered</p>
            </div>
            <div className="text-center px-4">
              <p className="text-4xl font-serif font-bold text-amber-500 mb-2">24/7</p>
              <p className="text-sm text-slate-300 font-medium uppercase tracking-wider">AI Consultation</p>
            </div>
            <div className="text-center px-4">
              <p className="text-4xl font-serif font-bold text-amber-500 mb-2">98%</p>
              <p className="text-sm text-slate-300 font-medium uppercase tracking-wider">Client Satisfaction</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 mb-4">Featured Properties</h2>
              <p className="text-slate-600 max-w-2xl text-lg">Handpicked exclusive properties curated for our most discerning clients.</p>
            </div>
            <Button variant="outline" asChild className="mt-4 md:mt-0">
              <Link href="/search">View All Properties <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
          </div>

          {isLoadingFeatured ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured.slice(0, 6).map((property, idx) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <PropertyCard property={property} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* AI Call to Action */}
      <section className="py-24 bg-slate-900 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
          <div className="absolute -top-[50%] -right-[10%] w-[70%] h-[150%] rounded-full bg-amber-500/20 blur-3xl filter" />
          <div className="absolute -bottom-[50%] -left-[10%] w-[70%] h-[150%] rounded-full bg-blue-500/20 blur-3xl filter" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center justify-center p-3 bg-amber-500/10 rounded-full mb-6">
              <Sparkles className="w-8 h-8 text-amber-500" />
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-white mb-6">
              Not sure where to start?
            </h2>
            <p className="text-xl text-slate-300 mb-10 leading-relaxed">
              Our AI property consultant is trained on thousands of data points to help you find the perfect match. Ask about neighborhoods, price trends, or specific amenities.
            </p>
            <Button size="lg" asChild className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold px-8 h-14 text-lg rounded-full">
              <Link href="/ai-assistant">Chat with AI Consultant</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
