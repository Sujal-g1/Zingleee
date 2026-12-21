import React, { useEffect, useContext } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Homepage from "./pages/Homepage"
import LoginPage from "./pages/LoginPage"
import ProfilePage from "./pages/ProfilePage"
import LandingPage from "./pages/LandingPage"
import InstructionsPage from "./pages/InstructionsPage"
import OfflineScreen from "./pages/OfflineScreen";
import LoadingScreen from "./pages/LoadingScreen";
import NotFoundPage from "./pages/NotFoundPage";
import EmailVerificationPage from "./pages/EmailVerificationPage";
import VoicePage from "./pages/VoicePage";
import TermsPage from "./pages/TermsPage";
import PrivacyPage from "./pages/PrivacyPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { Toaster } from "react-hot-toast"
import { AuthContext } from '../context/AuthContext'
import { NetworkContext } from '../context/NetworkContext'
import { ThemeProvider } from '../context/ThemeContext'
import { useNavigate } from "react-router-dom"
import PWAInstallPopup from './components/PWAInstallPopup'
import InAppNotificationListener from './components/InAppNotificationListener'



const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2 } },
}

const BgOrbs = () => (
  <div className="bg-orbs">
    <div className="orb orb-1" />
    <div className="orb orb-2" />
    <div className="orb orb-3" />
  </div>
)

const WelcomeRoute = () => {
  const { authUser } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate(authUser ? "/" : "/login");
    }, 2000);

    return () => clearTimeout(timer);
  }, [authUser, navigate]);

  return <LandingPage />;
};

const AppRoutes = () => {
  const { authUser , loading} = useContext(AuthContext)
  const { isOnline } = useContext(NetworkContext);

  const location = useLocation()

if (loading) {
    return <LoadingScreen />;
}

if (!isOnline) {
    return <OfflineScreen />;
}



  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={
          <motion.div {...pageVariants} style={{ height: '100%' }}>
            {authUser ? <Homepage /> : <Navigate to="/welcome" />}
          </motion.div>
        } />
        <Route path="/login" element={
          <motion.div {...pageVariants} style={{ minHeight: '100vh' }}>
            {!authUser ? <LoginPage /> : <Navigate to="/" />}
          </motion.div>
        } />

      <Route
        path="/verify-email"
        element={<EmailVerificationPage />}
      />

       <Route
        path="/voice"
        element={
          <ProtectedRoute>
            <motion.div
              {...pageVariants}
              style={{ minHeight: "100vh" }}
            >
              <VoicePage />
            </motion.div>
          </ProtectedRoute>
        }
      />

        <Route path="/profile" element={
          <motion.div {...pageVariants} style={{ minHeight: '100vh' }}>
            {authUser ? <ProfilePage /> : <Navigate to="/login" />}
          </motion.div>
        } />

        <Route path="/welcome"  element={
            <motion.div {...pageVariants}>
                         <WelcomeRoute />
           </motion.div> 
          }/>
       

        <Route path="/ins" element={
          <ProtectedRoute>
            <motion.div {...pageVariants} style={{ minHeight: '100vh' }}>
                  <InstructionsPage />
            </motion.div>
          </ProtectedRoute>
        }
      />

      <Route
        path="/terms"
        element={
          <motion.div
            {...pageVariants}
            style={{ minHeight: "100vh" }}
          >
            <TermsPage />
          </motion.div>
        }
      />

      <Route
        path="/privacy"
        element={
          <motion.div
            {...pageVariants}
            style={{ minHeight: "100vh" }}
          >
            <PrivacyPage />
          </motion.div>
        }
      />

      <Route
      path="*"
      element={
        <motion.div {...pageVariants} style={{ minHeight: "100vh" }}>
          <NotFoundPage />
        </motion.div>
      }
    />


      </Routes>
    </AnimatePresence>
  )
}

const App = () => {
  return (
    <ThemeProvider>
      <div className="noise" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <BgOrbs />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'rgba(20,20,40,0.9)',
                backdropFilter: 'blur(20px)',
                color: '#fff',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                fontFamily: 'Outfit, sans-serif',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#4ade80', secondary: 'transparent' } },
              error:   { iconTheme: { primary: '#f87171', secondary: 'transparent' } },
            }}
          />
          <AppRoutes />
          <PWAInstallPopup />
          <InAppNotificationListener />
        </div>
      </div>
    </ThemeProvider>
  )
}

export default App