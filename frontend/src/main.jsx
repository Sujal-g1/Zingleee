import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { ChatProvider } from '../context/ChatContext.jsx'
import { CommunityProvider } from '../context/CommunityContext.jsx'
import { NetworkProvider } from '../context/NetworkContext.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import { NotificationProvider } from '../context/NotificationContext.jsx';

import { registerSW } from "virtual:pwa-register";

registerSW({
  immediate: true,
  onRegisteredSW(swUrl, registration) {
    if (registration) {
      // Check for new deployments every hour
      setInterval(() => {
        registration.update();
      }, 60 * 60 * 1000);
    }
  },
});

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ScrollToTop />
    <NetworkProvider>
      <AuthProvider>
        <ChatProvider>
          <CommunityProvider>
          <NotificationProvider>
            <App />
          </NotificationProvider>
          </CommunityProvider>
        </ChatProvider>
      </AuthProvider>
    </NetworkProvider>
  </BrowserRouter>
)