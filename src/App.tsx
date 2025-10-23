import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ChatAssistant from "./components/ChatAssistant";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import CropAdvisor from "./pages/CropAdvisor";
import Weather from "./pages/Weather";
import News from "./pages/News";
import Marketplace from "./pages/Marketplace";
import PestDetection from "./pages/PestDetection";
import Dashboard from "./pages/Dashboard";
import SoilRecommendations from "./pages/SoilRecommendations";
import Feedback from "./pages/Feedback";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/crop-advisor" element={<CropAdvisor />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/news" element={<News />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/pest-detection" element={<PestDetection />} />
          <Route path="/soil-recommendations" element={<SoilRecommendations />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/dashboard" element={<Dashboard />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <ChatAssistant />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
