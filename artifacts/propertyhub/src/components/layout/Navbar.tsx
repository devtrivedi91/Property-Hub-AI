import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Building2, MessageSquare, Heart, CalendarCheck, Menu, Scale } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navbar() {
  const NavLinks = () => (
    <>
      <Link href="/search" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        Properties
      </Link>
      <Link href="/ai-assistant" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5">
        <MessageSquare className="w-4 h-4" />
        AI Consultant
      </Link>
      <Link href="/compare" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5">
        <Scale className="w-4 h-4" />
        Compare
      </Link>
      <Link href="/favorites" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5">
        <Heart className="w-4 h-4" />
        Favorites
      </Link>
      <Link href="/visits" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5">
        <CalendarCheck className="w-4 h-4" />
        My Visits
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-serif font-bold text-xl tracking-tight">
              PropertyHub <span className="text-amber-500">AI</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 ml-4">
            <NavLinks />
          </nav>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <div className="flex flex-col gap-5 mt-8">
              <NavLinks />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
