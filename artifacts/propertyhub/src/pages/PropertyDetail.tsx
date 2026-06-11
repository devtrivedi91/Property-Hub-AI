import { useState } from "react";
import { useRoute } from "wouter";
import { useGetProperty } from "@workspace/api-client-react";
import { formatIndianCurrency, formatArea } from "@/lib/format";
import { MapPin, Bed, Maximize, Phone, Calendar, Heart, Scale, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  isFavorite, addFavorite, removeFavorite,
  isInCompare, addCompare,
  addVisit,
} from "@/lib/storage";

const visitSchema = z.object({
  visitDate: z.string().min(1, "Date is required"),
  visitTime: z.string().min(1, "Time is required"),
  notes: z.string().optional(),
});

export default function PropertyDetail() {
  const [, params] = useRoute("/properties/:id");
  const id = parseInt(params?.id || "0");

  const { data: property, isLoading } = useGetProperty(id, {
    query: { enabled: !!id }
  });

  const [fav, setFav] = useState(() => isFavorite(id));
  const [compared, setCompared] = useState(() => isInCompare(id));
  const [visitBooked, setVisitBooked] = useState(false);

  const form = useForm<z.infer<typeof visitSchema>>({
    resolver: zodResolver(visitSchema),
    defaultValues: { visitDate: "", visitTime: "", notes: "" },
  });

  const toggleFavorite = () => {
    if (fav) {
      removeFavorite(id);
      setFav(false);
      toast.success("Removed from favorites");
    } else {
      addFavorite(id);
      setFav(true);
      toast.success("Saved to favorites");
    }
  };

  const toggleCompare = () => {
    if (compared) {
      toast.info("Already in compare list");
      return;
    }
    const added = addCompare(id);
    if (!added) {
      toast.error("You can compare up to 4 properties at a time");
      return;
    }
    setCompared(true);
    toast.success("Added to compare");
  };

  const onSubmitVisit = (values: z.infer<typeof visitSchema>) => {
    if (!property) return;
    addVisit({
      propertyId: id,
      propertyTitle: property.title,
      propertyCity: property.city,
      propertyImage: property.images?.[0] || "",
      visitDate: values.visitDate,
      visitTime: values.visitTime,
      notes: values.notes || "",
    });
    setVisitBooked(true);
    toast.success("Site visit booked! View in My Visits.");
    form.reset();
  };

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!property) {
    return <div className="h-screen flex items-center justify-center"><p>Property not found.</p></div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge className="bg-primary hover:bg-primary text-primary-foreground">{property.propertyType}</Badge>
            {property.isFeatured && <Badge className="bg-amber-500 text-slate-900 border-none hover:bg-amber-600">Featured</Badge>}
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 mb-2">{property.title}</h1>
          <div className="flex items-center text-muted-foreground">
            <MapPin className="w-4 h-4 mr-1" />
            <span>{property.address}, {property.city}, {property.state} {property.pincode}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
            {formatIndianCurrency(property.price)}
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={toggleCompare} disabled={compared}>
              <Scale className={`w-4 h-4 mr-2 ${compared ? "text-amber-500" : ""}`} />
              {compared ? "In Compare" : "Compare"}
            </Button>
            <Button variant="outline" size="sm" onClick={toggleFavorite}>
              <Heart className={`w-4 h-4 mr-2 ${fav ? "fill-red-500 text-red-500" : ""}`} />
              {fav ? "Saved" : "Save"}
            </Button>
          </div>
        </div>
      </div>

      {/* Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12 h-[50vh] min-h-[400px]">
        <div className="md:col-span-3 h-full">
          <img
            src={property.images?.[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80"}
            alt={property.title}
            className="w-full h-full object-cover rounded-xl"
          />
        </div>
        <div className="hidden md:flex flex-col gap-4 h-full">
          <img src={property.images?.[1] || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80"} alt="" className="w-full h-1/2 object-cover rounded-xl" />
          <img src={property.images?.[2] || "https://images.unsplash.com/photo-1600607687931-ce8105b456ce?w=600&q=80"} alt="" className="w-full h-1/2 object-cover rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-10">

          {/* Quick Specs */}
          <section className="bg-slate-50 p-6 rounded-xl flex flex-wrap gap-8 justify-around border">
            {property.bhk && (
              <div className="flex flex-col items-center gap-1">
                <Bed className="w-6 h-6 text-amber-500" />
                <span className="text-lg font-semibold">{property.bhk} BHK</span>
                <span className="text-xs text-muted-foreground uppercase">Bedrooms</span>
              </div>
            )}
            {property.carpetArea && (
              <div className="flex flex-col items-center gap-1">
                <Maximize className="w-6 h-6 text-amber-500" />
                <span className="text-lg font-semibold">{formatArea(property.carpetArea)}</span>
                <span className="text-xs text-muted-foreground uppercase">Carpet Area</span>
              </div>
            )}
            {property.superBuiltArea && (
              <div className="flex flex-col items-center gap-1">
                <Maximize className="w-6 h-6 text-amber-500" />
                <span className="text-lg font-semibold">{formatArea(property.superBuiltArea)}</span>
                <span className="text-xs text-muted-foreground uppercase">Super Built-up</span>
              </div>
            )}
            <div className="flex flex-col items-center gap-1">
              <Calendar className="w-6 h-6 text-amber-500" />
              <span className="text-lg font-semibold capitalize">{property.status}</span>
              <span className="text-xs text-muted-foreground uppercase">Status</span>
            </div>
          </section>

          {/* Description */}
          <section>
            <h2 className="text-2xl font-serif font-bold mb-4">About this property</h2>
            <p className="whitespace-pre-wrap leading-relaxed text-slate-600">{property.description || "No description provided."}</p>
          </section>

          <Separator />

          {/* Amenities */}
          <section>
            <h2 className="text-2xl font-serif font-bold mb-4">Amenities</h2>
            {property.amenities && property.amenities.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.amenities.map((amenity, i) => (
                  <div key={i} className="flex items-center gap-2 text-slate-700">
                    <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">Amenities information not available.</p>
            )}
          </section>

          <Separator />

          {/* Property Details */}
          <section>
            <h2 className="text-2xl font-serif font-bold mb-4">Property Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Property Type</span>
                <span className="font-medium">{property.propertyType}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Furnishing</span>
                <span className="font-medium">{property.furnished || "Not specified"}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Parking</span>
                <span className="font-medium">{property.parking ? "Available" : "Not available"}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">City</span>
                <span className="font-medium">{property.city}, {property.state}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">

          {/* Agent Card */}
          <Card className="border shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-serif font-semibold text-lg mb-4">Listed By</h3>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-xl font-serif text-slate-500">
                  {property.agentName?.[0] || "A"}
                </div>
                <div>
                  <p className="font-medium text-lg">{property.agentName || "Agent Name"}</p>
                  <p className="text-sm text-muted-foreground">Property Consultant</p>
                </div>
              </div>
              <Button className="w-full bg-slate-900 text-white hover:bg-slate-800">
                <Phone className="w-4 h-4 mr-2" />
                {property.agentPhone || "Contact Agent"}
              </Button>
            </CardContent>
          </Card>

          {/* Site Visit Form */}
          <Card className="border-t-4 border-t-amber-500 shadow-md bg-slate-50">
            <CardContent className="p-6">
              <h3 className="font-serif font-semibold text-xl mb-2">Book Site Visit</h3>
              <p className="text-sm text-muted-foreground mb-6">Schedule an in-person or virtual tour with the agent.</p>

              {visitBooked ? (
                <div className="text-center py-4">
                  <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
                  <p className="font-semibold text-green-700">Visit Booked!</p>
                  <p className="text-sm text-muted-foreground mt-1">Check My Visits to manage your schedule.</p>
                  <Button variant="link" size="sm" className="mt-2" onClick={() => setVisitBooked(false)}>
                    Book another date
                  </Button>
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmitVisit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="visitDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input type="date" min={new Date().toISOString().split("T")[0]} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="visitTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Time</FormLabel>
                            <FormControl>
                              <Input type="time" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notes (Optional)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Any specific requirements?" className="resize-none" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold">
                      Request Schedule
                    </Button>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
