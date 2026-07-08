import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import DashboardShell from './components/layout/DashboardShell';
import PublicHeader from './components/layout/PublicHeader';
import PublicFooter from './components/layout/PublicFooter';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Services from './pages/public/Services';
import Facilities from './pages/public/Facilities';
import Gallery from './pages/public/Gallery';
import PublicAnnouncements from './pages/public/Announcements';
import Contact from './pages/public/Contact';
import Donate from './pages/public/Donate';
import Volunteer from './pages/public/Volunteer';

// Auth Page
import Login from './pages/Login';

// Dashboard Pages
import Overview from './pages/dashboard/Overview';
import Residents from './pages/dashboard/Residents';
import ResidentDetail from './pages/dashboard/ResidentDetail';
import Medicines from './pages/dashboard/Medicines';
import Meals from './pages/dashboard/Meals';
import CareLogs from './pages/dashboard/CareLogs';
import Messages from './pages/dashboard/Messages';
import Announcements from './pages/dashboard/Announcements';

// Protected Route Guard Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-zinc-500">Loading your profile coordinates...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public Layout wrapper containing header/footer
const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-50/50">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
          <Route path="/services" element={<PublicLayout><Services /></PublicLayout>} />
          <Route path="/facilities" element={<PublicLayout><Facilities /></PublicLayout>} />
          <Route path="/gallery" element={<PublicLayout><Gallery /></PublicLayout>} />
          <Route path="/announcements" element={<PublicLayout><PublicAnnouncements /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
          <Route path="/donate" element={<PublicLayout><Donate /></PublicLayout>} />
          <Route path="/volunteer" element={<PublicLayout><Volunteer /></PublicLayout>} />
          
          {/* Authenticated Staff Login */}
          <Route path="/login" element={<Login />} />

          {/* Secure Dashboard Workspace */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardShell>
                  <Overview />
                </DashboardShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/residents"
            element={
              <ProtectedRoute>
                <DashboardShell>
                  <Residents />
                </DashboardShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/residents/:id"
            element={
              <ProtectedRoute>
                <DashboardShell>
                  <ResidentDetail />
                </DashboardShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/medicines"
            element={
              <ProtectedRoute>
                <DashboardShell>
                  <Medicines />
                </DashboardShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/meals"
            element={
              <ProtectedRoute>
                <DashboardShell>
                  <Meals />
                </DashboardShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/care-logs"
            element={
              <ProtectedRoute>
                <DashboardShell>
                  <CareLogs />
                </DashboardShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/messages"
            element={
              <ProtectedRoute>
                <DashboardShell>
                  <Messages />
                </DashboardShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/announcements"
            element={
              <ProtectedRoute>
                <DashboardShell>
                  <Announcements />
                </DashboardShell>
              </ProtectedRoute>
            }
          />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
