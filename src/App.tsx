import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing.tsx";
import Auth from "./pages/Auth.tsx";
import Onboarding from "./pages/Onboarding.tsx";
import AppShell from "./components/AppShell.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import ArthAI from "./pages/ArthAI.tsx";
import Notes from "./pages/Notes.tsx";
import Memory from "./pages/Memory.tsx";
import SettingsPage from "./pages/Settings.tsx";
import ComingSoon from "./pages/ComingSoon.tsx";
import { AuthProvider } from "@/lib/auth";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner richColors theme="dark" />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/app" element={<AppShell />}>
              <Route index element={<Dashboard />} />
              <Route path="ai" element={<ArthAI />} />
              <Route path="notes" element={<Notes />} />
              <Route path="memory" element={<Memory />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="documents" element={<ComingSoon title="Document Intelligence" hint="Upload PDFs, DOCX, PPT — summarize, Q&A, extract." />} />
              <Route path="mindmaps" element={<ComingSoon title="Mind Maps" hint="Generate interactive maps from any topic." />} />
              <Route path="timer" element={<ComingSoon title="Focus Timer" hint="Pomodoro, deep work, ambient audio." />} />
              <Route path="career" element={<ComingSoon title="Career Hub" hint="Roadmaps, resume builder, calculators." />} />
              <Route path="news" element={<ComingSoon title="Commerce News" hint="Editorial briefings, explained simply." />} />
              <Route path="events" element={<ComingSoon title="Events" hint="Workshops, seminars, job fairs." />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
