import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UserProvider } from './contexts/UserContext';
import { RecommendationProvider } from './contexts/RecommendationContext';
import { ShortlistProvider } from './contexts/ShortlistContext';
import LandingPage from './pages/LandingPage';
import ChatPage from './pages/ChatPage';
import RecommendationDashboard from './pages/RecommendationDashboard';

function AppProviders({ children }) {
  return (
    <UserProvider>
      <RecommendationProvider>
        <ShortlistProvider>
          {children}
        </ShortlistProvider>
      </RecommendationProvider>
    </UserProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/dashboard" element={<RecommendationDashboard />} />
        </Routes>
      </AppProviders>
    </BrowserRouter>
  );
}
