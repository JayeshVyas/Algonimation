import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import WaveMesh from "@/components/ui/wave-mesh";
import { SmoothCursor } from "@/components/ui/smooth-cursor";
import Home from "@/pages/home";
import AboutPage from "@/pages/about";
import ServicesPage from "@/pages/services";
import ProductsPage from "@/pages/products";
import ContactPage from "@/pages/contact";
import ServiceDetailPage from "@/pages/services/[service]";
import NotFound from "@/pages/not-found";

const WAVE_MESH_NIGHT_COLORS: [string, string, string] = [
  "#06070a",
  "#c9d6ea",
  "#f0b37a",
];

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={AboutPage} />
      <Route path="/services" component={ServicesPage} />
      <Route path="/products" component={ProductsPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/services/:service" component={ServiceDetailPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SmoothCursor />
        <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
          <WaveMesh
            colors={WAVE_MESH_NIGHT_COLORS}
            crests={false}
            className="h-full w-full"
          />
        </div>
        <div className="relative z-[1] min-h-screen overflow-x-clip">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
