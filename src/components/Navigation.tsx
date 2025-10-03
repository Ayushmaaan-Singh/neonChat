import React from 'react';
import { Home, User, MessageCircle, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { signOutUser } from '../firebase/auth';

interface NavigationProps {
  currentPage: 'wall' | 'profile' | 'messages';
  setCurrentPage: (page: 'wall' | 'profile' | 'messages') => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentPage, setCurrentPage }) => {
  const { currentUser } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const navItems = [
    { id: 'wall', icon: Home, label: 'Wall Feed' },
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'messages', icon: MessageCircle, label: 'Messages' },
  ] as const;

  return (
    <nav className="bg-gray-900 border-b border-gray-700 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-400 to-gray-400 bg-clip-text text-transparent">
            NeonChat
          </h1>
          
          <div className="flex space-x-4">
            {navItems.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setCurrentPage(id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                  currentPage === id
                    ? 'bg-gray-500/20 text-gray-400 border border-gray-500/50 shadow-lg shadow-gray-500/25'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <img
              src={currentUser?.photoURL || ''}
              alt={currentUser?.displayName || ''}
              className="w-8 h-8 rounded-full border-2 border-gray-500/50"
              referrerPolicy='no-referrer'
            />
            <span className="hidden sm:inline text-white text-sm">
              {currentUser?.displayName}
            </span>
          </div>
          
          <button
            onClick={handleSignOut}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors duration-200"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;