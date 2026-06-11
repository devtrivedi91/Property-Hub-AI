import { Building2 } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-200 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="bg-amber-500 text-slate-900 p-1.5 rounded-md">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="font-serif font-bold text-xl tracking-tight text-white">PropertyHub <span className="text-amber-500">AI</span></span>
            </Link>
            <p className="text-slate-400 max-w-sm mb-6">
              The premium enterprise real estate platform for serious property seekers in India. Making your most important financial decision smarter.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/search" className="hover:text-amber-500 transition-colors">Search Properties</Link></li>
              <li><Link href="/compare" className="hover:text-amber-500 transition-colors">Compare</Link></li>
              <li><Link href="/ai-assistant" className="hover:text-amber-500 transition-colors">AI Consultant</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="#" className="hover:text-amber-500 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-amber-500 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-amber-500 transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-amber-500 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} PropertyHub AI. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
