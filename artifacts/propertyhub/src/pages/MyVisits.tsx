import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck, Clock, MapPin, X } from "lucide-react";
import { getVisits, cancelVisit, StoredVisit } from "@/lib/storage";
import { toast } from "sonner";

const statusColors: Record<StoredVisit["status"], string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
};

export default function MyVisits() {
  const [visits, setVisits] = useState<StoredVisit[]>(() => getVisits());

  const handleCancel = (id: string) => {
    cancelVisit(id);
    setVisits(getVisits());
    toast.success("Visit cancelled");
  };

  const upcoming = visits.filter(v => v.status !== "cancelled");
  const cancelled = visits.filter(v => v.status === "cancelled");

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-serif font-bold flex items-center gap-3">
          <CalendarCheck className="w-8 h-8 text-primary" />
          My Site Visits
        </h1>
        <p className="text-muted-foreground mt-2">Track your scheduled property visits.</p>
      </div>

      {visits.length === 0 ? (
        <div className="h-[40vh] flex flex-col items-center justify-center text-center bg-slate-50 rounded-xl border border-dashed">
          <div className="bg-white p-4 rounded-full shadow-sm mb-4">
            <CalendarCheck className="w-8 h-8 text-slate-300" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No visits booked yet</h2>
          <p className="text-muted-foreground mb-6 max-w-md">
            Find a property you like and click "Book Site Visit" to schedule a tour.
          </p>
          <Button asChild>
            <Link href="/search">Browse Properties</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {upcoming.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-4 text-slate-700">Upcoming Visits</h2>
              <div className="space-y-4">
                {upcoming.map(visit => (
                  <div key={visit.id} className="bg-white border rounded-xl p-6 flex flex-col sm:flex-row gap-6 shadow-sm">
                    <img
                      src={visit.propertyImage || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400"}
                      alt={visit.propertyTitle}
                      className="w-full sm:w-32 h-24 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <Link href={`/properties/${visit.propertyId}`} className="font-semibold text-primary hover:underline line-clamp-1 text-lg">
                            {visit.propertyTitle}
                          </Link>
                          <div className="flex items-center text-sm text-muted-foreground mt-1">
                            <MapPin className="w-3.5 h-3.5 mr-1" />
                            {visit.propertyCity}
                          </div>
                        </div>
                        <Badge className={`shrink-0 border ${statusColors[visit.status]} capitalize`} variant="outline">
                          {visit.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-slate-600 mb-4">
                        <span className="flex items-center gap-1.5">
                          <CalendarCheck className="w-4 h-4 text-amber-500" />
                          {new Date(visit.visitDate).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" })}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-amber-500" />
                          {visit.visitTime}
                        </span>
                      </div>
                      {visit.notes && (
                        <p className="text-sm text-muted-foreground italic mb-4">Note: {visit.notes}</p>
                      )}
                      {visit.status === "pending" && (
                        <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-red-50" onClick={() => handleCancel(visit.id)}>
                          <X className="w-4 h-4 mr-1.5" />
                          Cancel Visit
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {cancelled.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-4 text-slate-400">Cancelled Visits</h2>
              <div className="space-y-3 opacity-60">
                {cancelled.map(visit => (
                  <div key={visit.id} className="bg-slate-50 border rounded-xl p-4 flex items-center gap-4">
                    <img
                      src={visit.propertyImage || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400"}
                      alt={visit.propertyTitle}
                      className="w-16 h-12 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-600 line-clamp-1">{visit.propertyTitle}</p>
                      <p className="text-sm text-slate-400">{visit.visitDate} at {visit.visitTime}</p>
                    </div>
                    <Badge className="border border-red-200 bg-red-50 text-red-600 shrink-0" variant="outline">Cancelled</Badge>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
