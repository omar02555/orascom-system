import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ServiceSuspended from "./pages/ServiceSuspended";

const queryClient = new QueryClient();

// Set to true to show service suspension page
const SERVICE_SUSPENDED = true;

const App = () => {
  if (SERVICE_SUSPENDED) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ServiceSuspended />
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  // Normal app routing (currently disabled)
  return null;
};

export default App;
