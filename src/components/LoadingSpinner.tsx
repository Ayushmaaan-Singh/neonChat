import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="relative">
          <div className="animate-spin w-16 h-16 border-4 border-gray-400/30 border-t-gray-400 rounded-full mb-4"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-blue-400 rounded-full animate-spin" style={{ animationDelay: '0.5s', animationDuration: '1.5s' }}></div>
        </div>
        <p className="text-gray-400">Loading NeonChat...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;