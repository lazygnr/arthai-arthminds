import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing.tsx";
import Auth from "./pages/Auth.tsx";
import ResetPassword from "./pages/ResetPassword.tsx";
import Onboarding from "./pages/Onboarding.tsx";
import AppShell from "./components/AppShell.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import ArthAI from "./pages/ArthAI.tsx";
import Notes from "./pages/Notes.tsx";
import Memory from "./pages/Memory.tsx";
import SettingsPage from "./pages/Settings.tsx";
import ComingSoon from "./pages/ComingSoon.tsx";
import Documents from "./pages/Documents.tsx";
import DocumentWorkspace from "./pages/DocumentWorkspace.tsx";
import MindMaps from "./pages/MindMaps.tsx";
import MindMapView from "./pages/MindMapView.tsx";
import KnowledgeGraph from "./pages/KnowledgeGraph.tsx";
import CareerHub from "./pages/CareerHub.tsx";
import Jobs from "./pages/Jobs.tsx";
import ResumeBuilder from "./pages/ResumeBuilder.tsx";
import InterviewPrep from "./pages/InterviewPrep.tsx";
import News from "./pages/News.tsx";
import { AuthProvider } from "@/lib/auth";
import NotFound from "./pages/NotFound.tsx";
import Terms from "./pages/legal/Terms.tsx";
import Privacy from "./pages/legal/Privacy.tsx";
import CookiesPage from "./pages/legal/Cookies.tsx";
import Community from "./pages/legal/Community.tsx";
import Trust from "./pages/legal/Trust.tsx";
import About from "./pages/About.tsx";
import Timer from "./pages/Timer.tsx";
import Me from "./pages/Me.tsx";
import BlogIndex from "./pages/blog/BlogIndex.tsx";
import BlogPost from "./pages/blog/BlogPost.tsx";
import AdminBlog from "./pages/blog/AdminBlog.tsx";
import { CookieConsent } from "@/components/CookieConsent";
import { NativeBridge } from "@/components/NativeBridge";
import Admin from "./pages/Admin.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner richColors theme="dark" />
        <BrowserRouter>
          <NativeBridge />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/legal/terms" element={<Terms />} />
            <Route path="/legal/privacy" element={<Privacy />} />
            <Route path="/legal/cookies" element={<CookiesPage />} />
            <Route path="/legal/community" element={<Community />} />
            <Route path="/legal/trust" element={<Trust />} />
            <Route path="/about" element={<About />} />
            <Route path="/blog" element={<BlogIndex />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/app" element={<AppShell />}>
              <Route index element={<Dashboard />} />
              <Route path="ai" element={<ArthAI />} />
              <Route path="notes" element={<Notes />} />
              <Route path="memory" element={<Memory />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="me" element={<Me />} />
              <Route path="timer" element={<Timer />} />
              <Route path="admin" element={<Admin />} />
              <Route path="admin/blog" element={<AdminBlog />} />
              <Route path="documents" element={<Documents />} />
              <Route path="documents/:id" element={<DocumentWorkspace />} />
              <Route path="mindmaps" element={<MindMaps />} />
              <Route path="mindmaps/:id" element={<MindMapView />} />
              <Route path="graph" element={<KnowledgeGraph />} />
              <Route path="career" element={<CareerHub />} />
              <Route path="career/jobs" element={<Jobs />} />
              <Route path="career/resume" element={<ResumeBuilder />} />
              <Route path="career/interview" element={<InterviewPrep />} />
              <Route path="news" element={<News />} />
              <Route path="events" element={<ComingSoon title="Events" hint="Workshops, seminars, job fairs." />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          <CookieConsent />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
