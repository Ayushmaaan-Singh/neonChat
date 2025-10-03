import React, { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { useFirestore } from './hooks/useFirestore';
import ProtectedRoute from './components/ProtectedRoute';
import Navigation from './components/Navigation';
import WallFeed from './components/WallFeed';
import Profile from './components/Profile';
import DirectMessages from './components/DirectMessages';
import LoadingSpinner from './components/LoadingSpinner';

const AppContent: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'wall' | 'profile' | 'messages'>('wall');
  const { initialized } = useFirestore();

  if (!initialized) {
    return <LoadingSpinner />;
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'wall':
        return <WallFeed />;
      case 'profile':
        return <Profile />;
      case 'messages':
        return <DirectMessages />;
      default:
        return <WallFeed />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="py-6">
        {renderCurrentPage()}
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <AppContent />
      </ProtectedRoute>
    </AuthProvider>
  );
}

export default App;