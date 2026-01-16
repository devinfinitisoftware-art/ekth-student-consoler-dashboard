import React, { useState } from 'react'
import Navbar from "../../../components/navbar"
import AcademicInformation from "../../../components/counselor/Profile/AcademicInformation"
import PaymentMethod from "../../../components/counselor/Profile/PaymentMethod"
import ChangePassword from "../../../components/counselor/Profile/ChangePassword"
import PersonalInformation from "../../../components/counselor/Profile/PersonalInformation"
import UploadDocuments from "../../../components/counselor/Profile/UploadDocuments"

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('personal')

  const tabs = [
    { id: 'personal', name: 'Personal Information' },
    { id: 'academic', name: 'Bio' },
    { id: 'documents', name: 'Upload Documents' },
    { id: 'payment', name: 'Payment Method' },
    { id: 'password', name: 'Change Password' },
  ]

  const renderTabContent = () => {
    switch (activeTab) {
      case 'personal':
        return <PersonalInformation />
      case 'academic':
        return <AcademicInformation />
      case 'documents':
        return <UploadDocuments />
      case 'payment':
        return <PaymentMethod />
      case 'password':
        return <ChangePassword />
      default:
        return <PersonalInformation />
    }
  }

  return (
    <div className="flex flex-col max-w-7xl">
      <Navbar title="Profile" />
      <div className="bg-gray-50 min-h-screen">
        {/* Main Profile Card */}
        <div className="bg-white rounded-xl shadow-lg">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto scrollbar-hide px-4 sm:px-6">
              <div className="flex space-x-1 sm:space-x-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-3 px-3 sm:px-5 border-b-2 font-inter text-sm leading-none tracking-[0%] transition-all duration-200 whitespace-nowrap flex-shrink-0 ${
                      activeTab === tab.id
                        ? 'border-[#5B7C99] text-[#5B7C99] font-medium bg-blue-50 rounded-t-lg'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-t-lg'
                    }`}
                  >
                    {tab.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage