import React, { useState, useRef, useEffect } from 'react'
import Navbar from "../../../components/navbar"
import AcademicInformation from "../../../components/student/Profile/AcademicInformation"
import PaymentMethod from "../../../components/student/Profile/PaymentMethod"
import ChangePassword from "../../../components/student/Profile/ChangePassword"
import PersonalInformation from "../../../components/student/Profile/PersonalInformation"
import Awards from "../../../components/student/Profile/Awards"
import VolunteerWork from "../../../components/student/Profile/VolunteerWork"
import ClubsAndActivities from "../../../components/student/Profile/ClubsAndActivities"
import { FiShare2, FiCheck, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('personal')
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareLink, setShareLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [showLeftArrow, setShowLeftArrow] = useState(false)
  const [showRightArrow, setShowRightArrow] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const tabs = [
    { id: 'personal', name: 'Personal Information' },
    { id: 'academic', name: 'Academic Information' },
    { id: 'awards', name: 'Awards' },
    { id: 'volunteer', name: 'Volunteer Work' },
    { id: 'clubs', name: 'Clubs & Activities' },
    { id: 'payment', name: 'Payment Method' },
    { id: 'password', name: 'Change Password' },
  ]

  const renderTabContent = () => {
    switch (activeTab) {
      case 'personal':
        return <PersonalInformation />
      case 'academic':
        return <AcademicInformation />
      case 'awards':
        return <Awards />
      case 'volunteer':
        return <VolunteerWork />
      case 'clubs':
        return <ClubsAndActivities />
      case 'payment':
        return <PaymentMethod />
      case 'password':
        return <ChangePassword />
      default:
        return <PersonalInformation />
    }
  }

  const handleShareProfile = () => {
    // Generate a unique share link (in production, this would be from backend)
    const link = `${window.location.origin}/shared-profile/${Math.random().toString(36).substr(2, 9)}`
    setShareLink(link)
    setShowShareModal(true)
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
      setShowLeftArrow(scrollLeft > 0)
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1)
    }
  }

  const scrollTabs = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

  useEffect(() => {
    checkScrollButtons()
    const container = scrollContainerRef.current
    if (container) {
      container.addEventListener('scroll', checkScrollButtons)
      window.addEventListener('resize', checkScrollButtons)
      return () => {
        container.removeEventListener('scroll', checkScrollButtons)
        window.removeEventListener('resize', checkScrollButtons)
      }
    }
  }, [])

  return (
    <div className="flex flex-col max-w-7xl">
      <Navbar title="Profile" />
      <div className="bg-gray-50 min-h-screen">
        {/* Share Profile Button */}
        <div className="flex justify-end mb-4 px-4 sm:px-6">
          <button
            onClick={handleShareProfile}
            className="inline-flex items-center gap-2 mt-2 px-4 py-2 bg-[#5B7C99] text-white rounded-lg hover:bg-[#4A6B8A] transition-colors text-sm font-medium"
          >
            <FiShare2 className="w-4 h-4" />
            Share Profile with Counselor
          </button>
        </div>

        {/* Main Profile Card */}
        <div className="bg-white rounded-xl shadow-lg">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="relative group">
              {/* Left Arrow */}
              {showLeftArrow && (
                <button
                  onClick={() => scrollTabs('left')}
                  className="absolute left-0 top-0 bottom-0 z-10 px-2 bg-gradient-to-r from-white via-white to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  aria-label="Scroll left"
                >
                  <div className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center hover:shadow-lg transition-shadow">
                    <FiChevronLeft className="w-4 h-4 text-gray-600" />
                  </div>
                </button>
              )}

              {/* Tabs Container */}
              <div 
                ref={scrollContainerRef}
                className="flex overflow-x-auto px-4 sm:px-6 custom-scrollbar scroll-smooth"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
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

              {/* Right Arrow */}
              {showRightArrow && (
                <button
                  onClick={() => scrollTabs('right')}
                  className="absolute right-0 top-0 bottom-0 z-10 px-2 bg-gradient-to-l from-white via-white to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  aria-label="Scroll right"
                >
                  <div className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center hover:shadow-lg transition-shadow">
                    <FiChevronRight className="w-4 h-4 text-gray-600" />
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6">
            {renderTabContent()}
          </div>
        </div>

        {/* Share Modal */}
        {showShareModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="font-inter font-medium text-lg text-black mb-4">Share Your Profile</h3>
              <p className="font-inter text-sm text-gray-600 mb-4">
                Share this link with your counselor to give them access to your profile information.
              </p>
              
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono bg-gray-50"
                />
                <button
                  onClick={handleCopyLink}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    copied 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {copied ? <FiCheck className="w-4 h-4" /> : 'Copy'}
                </button>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowShareModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProfilePage
