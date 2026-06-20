import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";

import { PipelineProvider } from "@/lib/pipeline-store";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "@/pages/Index";
import Expenses from "@/pages/Expenses";
import Security from "@/pages/Security";
import NotFound from "@/pages/NotFound";

function App() {
  return (
    <ErrorBoundary>
      <PipelineProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/security" element={<Security />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
      </PipelineProvider>
    </ErrorBoundary>
  );
}

export default App;
