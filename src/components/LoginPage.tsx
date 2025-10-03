import React from 'react';
import { MessageSquare } from 'lucide-react';
import { signInWithGoogle } from '../firebase/auth';

const LoginPage: React.FC = () => {
  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Error signing in:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-md w-full border border-gray-700">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-gray-500/20 rounded-full border border-gray-500/50">
              <MessageSquare className="w-8 h-8 text-gray-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">NeonChat</h1>
          <p className="text-gray-400">Join the glowing community</p>
        </div>

        <button
          onClick={handleGoogleSignIn}
          className="w-full bg-gradient-to-r from-gray-500 to-blue-500 text-white py-3 px-6 rounded-lg font-semibold hover:from-gray-600 hover:to-blue-600 transition-all duration-200 shadow-lg hover:shadow-gray-500/25 border border-gray-500/50"
        >
          Continue with Google
        </button>

        <p className="text-gray-500 text-sm text-center mt-6">
          Sign in to start chatting with the community
        </p>
      </div>
    </div>
  );
};

export default LoginPage;