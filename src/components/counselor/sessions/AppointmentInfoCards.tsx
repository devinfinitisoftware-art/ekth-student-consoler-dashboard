import React from 'react'
import { FiVideo, FiUserPlus } from 'react-icons/fi'

const SessionsInfoCards = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mt-4 gap-6 mb-6">
      {/* Upcoming Sessions Card */}
      <div className="bg-[#5B7C99] rounded-xl p-6 shadow-sm">
        <div className="font-poppins font-normal text-[26px] leading-none text-white mb-2">
          10:30 pm
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-white">
            Upcoming Sessions
          </div>
          <FiVideo className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* Today's Sessions Card */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="font-poppins font-normal text-[26px] leading-none text-[#5B7C99] mb-2">
          04
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-gray-700">
            Today's Sessions
          </div>
          <FiVideo className="w-6 h-6 text-[#5B7C99]" />
        </div>
      </div>

      {/* Sessions in Queue Card */}
      {/* <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="font-poppins font-normal text-[26px] leading-none text-[#5B7C99] mb-2">
          30
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-gray-700">
            Sessions in Queue
          </div>
          <FiUserPlus className="w-6 h-6 text-[#5B7C99]" />
        </div>
      </div> */}

      {/* Completed Sessions Card */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="font-poppins font-normal text-[26px] leading-none text-[#5B7C99] mb-2">
          15
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-gray-700">
            Completed Sessions
          </div>
        </div>
      </div>
    </div>
  )
}

export default SessionsInfoCards