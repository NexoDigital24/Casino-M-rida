import { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Events from './components/Events';
import About from './components/About';
import Announcements from './components/Announcements';
import Newsletter from './components/Newsletter';
import Contact from './components/Contact';
import Footer from './components/Footer';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import { AuthProvider, useAuth } from './contexts/AuthContext';

type View = 'home' | 'login' | 'dashboard';

function AppContent() {
  const [currentView, setCurrentView] = useState<View>('home');
  const { isAuthenticated } = useAuth();

  const handleLoginClick = () => {
    if (isAuthenticated) {
      setCurrentView('dashboard');
    } else {
      setCurrentView('login');
    }
  };

  const handlePanelClick = () => {
    setCurrentView('dashboard');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
  };

  const handleLoginSuccess = () => {
    setCurrentView('dashboard');
  };

  if (currentView === 'login') {
    return <LoginPage onBack={handleBackToHome} onSuccess={handleLoginSuccess} />;
  }

  if (currentView === 'dashboard') {
    return <Dashboard onBack={handleBackToHome} />;
  }

  return (
    <div className="min-h-screen bg-black">
      <Header
        onLoginClick={handleLoginClick}
        onPanelClick={handlePanelClick}
        isLoggedIn={isAuthenticated}
      />
      <main>
        <Hero />
        <Announcements />
        <Events />
        <About />
        <Newsletter />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
