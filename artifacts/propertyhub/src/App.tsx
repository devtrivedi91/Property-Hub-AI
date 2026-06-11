import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

import Home from "@/pages/Home";
import Search from "@/pages/Search";
import PropertyDetail from "@/pages/PropertyDetail";
import Compare from "@/pages/Compare";
import Favorites from "@/pages/Favorites";
import AiChat from "@/pages/AiChat";
import MyVisits from "@/pages/MyVisits";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  const [location] = useLocation();
  const isChat = location === "/ai-assistant";

  return (
    <div className={`flex flex-col ${isChat ? "h-screen overflow-hidden" : "min-h-screen"}`}>
      <Navbar />
      <main className={`flex-1 ${isChat ? "overflow-hidden flex flex-col" : ""}`}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/search" component={Search} />
          <Route path="/properties/:id" component={PropertyDetail} />
          <Route path="/compare" component={Compare} />
          <Route path="/favorites" component={Favorites} />
          <Route path="/ai-assistant" component={AiChat} />
          <Route path="/visits" component={MyVisits} />
          <Route component={NotFound} />
        </Switch>
      </main>
      {!isChat && <Footer />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
          <Toaster />
        </WouterRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
