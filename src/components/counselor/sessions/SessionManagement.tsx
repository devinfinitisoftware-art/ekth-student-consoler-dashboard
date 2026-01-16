// components/CounselorDashboard.tsx
import React, { useState } from 'react';
import SessionsRequests from './SessionsRequests';
import AvailabilityManager from './AvailabilityManager';

const SessionManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sessions' | 'availability'>('sessions');

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 border-b border-gray-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('sessions')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'sessions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Session Requests
            </button>
            <button
              onClick={() => setActiveTab('availability')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'availability'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Manage Availability
            </button>
          </nav>
        </div>

        {/* Content */}
        {activeTab === 'sessions' && <SessionsRequests />}
        {activeTab === 'availability' && <AvailabilityManager />}
      </div>
    </div>
  );
};

export default SessionManagement;