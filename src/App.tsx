import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { LoadingSpinner } from "./components/common/LoadingSpinner";
import { useAuth } from "./context/AuthContext";
import { RoleGuard } from "./components/auth/RoleGuard";

// Lazy Load Pages
const LandingPage = lazy(() => import("./pages/LandingPage"));
const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const Onboarding = lazy(() => import("./pages/auth/Onboarding"));
const Discovery = lazy(() => import("./pages/participant/Discovery"));
const ParticipantDashboard = lazy(() => import("./pages/participant/Dashboard"));
const Profile = lazy(() => import("./pages/common/Profile"));

// Host Pages Lazy Load
const HostDashboard = lazy(() => import("./pages/host/HostDashboard"));
const HostWorkshops = lazy(() => import("./pages/host/HostWorkshops"));
const CreateWorkshop = lazy(() => import("./pages/host/CreateWorkshop"));
const WorkshopDetails = lazy(() => import("./pages/host/WorkshopDetails"));
const HostParticipants = lazy(() => import("./pages/host/HostParticipants"));
const HostRevenue = lazy(() => import("./pages/host/HostRevenue"));
const HostAnalytics = lazy(() => import("./pages/host/HostAnalytics"));
const HostSettings = lazy(() => import("./pages/host/Settings"));
const HostLayout = lazy(() => import("./components/host/HostLayout").then(module => ({ default: module.HostLayout })));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

// Wrap routes component to access Auth Context
const AppRoutes = () => {
  const { loading } = useAuth();



  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/workshops" element={<Discovery />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Protected Routes (Require Role) */}
      <Route element={<RoleGuard />}>
        <Route path="/dashboard" element={<ParticipantDashboard />} />
        <Route path="/profile" element={<Profile />} />

        {/* Host Dashboard Routes */}
        <Route path="/host" element={<HostLayout />}>
          <Route index element={<HostDashboard />} />
          <Route path="workshops" element={<HostWorkshops />} />
          <Route path="workshops/new" element={<CreateWorkshop />} />
          <Route path="workshops/:id" element={<WorkshopDetails />} />
          <Route path="participants" element={<HostParticipants />} />
          <Route path="revenue" element={<HostRevenue />} />
          <Route path="analytics" element={<HostAnalytics />} />
          <Route path="settings" element={<HostSettings />} />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingSpinner />}>
            <AppRoutes />
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
