import React from 'react'
import { FiVideo, FiUserPlus, FiUserCheck } from 'react-icons/fi'

const AppointmentInfoCards = () => {
  return (
    <div className="grid grid-cols-1 mt-3 md:grid-cols-3 gap-6 mb-6 max-w-7xl">
      {/* Upcoming Appointment Card */}
      <div className="bg-[#5B7C99] rounded-xl p-6 shadow-sm">
        <div className="font-poppins font-normal text-[26px] leading-none text-white mb-2">
          10:30 pm
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-white">
            Upcoming Appointment
          </div>
          <FiVideo className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* Reschedule Appointments Card */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="font-poppins font-normal text-[26px] leading-none text-[#5B7C99] mb-2">
          30+
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-gray-700">
            Reschedule Appointments
          </div>
          <FiUserPlus className="w-6 h-6 text-[#5B7C99]" />
        </div>
      </div>

      {/* Completed Appointments Card */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="font-poppins font-normal text-[26px] leading-none text-[#5B7C99] mb-2">
          32
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-gray-700">
            Completed Appointments
          </div>
          <FiUserCheck className="w-6 h-6 text-[#5B7C99]" />
        </div>
      </div>
    </div>
  )
}

export default AppointmentInfoCards