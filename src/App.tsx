import { useState, useEffect } from 'react';
import { getCurrentUser } from './store';
import { Page } from './types';
import LoginPage from './components/Auth/LoginPage';
import RegisterPage from './components/Auth/RegisterPage';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './components/Dashboard';
import APITester from './components/APITester';
import HistoryPage from './components/History';
import SavedRequestsPage from './components/SavedRequests';
import EnvironmentsPage from './components/Environments';
import MLPredictorPage from './components/MLPredictor';
import GenAIAssistantPage from './components/GenAIAssistant';
import StatusCodesPage from './components/StatusCodes';

type AuthView = 'login' | 'register' | 'app';

export default function App() {
  const [authView, setAuthView] = useState<AuthView>('login');
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    if (user) setAuthView('app');
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'api-tester': return <APITester />;
      case 'history': return <HistoryPage />;
      case 'saved': return <SavedRequestsPage />;
      case 'environments': return <EnvironmentsPage />;
      case 'ml-predictor': return <MLPredictorPage />;
      case 'genai-assistant': return <GenAIAssistantPage />;
      case 'status-codes': return <StatusCodesPage />;
      default: return <Dashboard />;
    }
  };

  if (authView === 'login') {
    return (
      <LoginPage
        onLogin={() => setAuthView('app')}
        onSwitchToRegister={() => setAuthView('register')}
      />
    );
  }

  if (authView === 'register') {
    return (
      <RegisterPage
        onRegister={() => setAuthView('app')}
        onSwitchToLogin={() => setAuthView('login')}
      />
    );
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main className="flex-1 overflow-y-auto">
        {renderPage()}
      </main>
    </div>
  );
}
