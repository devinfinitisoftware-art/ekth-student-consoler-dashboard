import React from 'react'
import { FiSearch, FiMoreVertical, FiArrowUpRight } from 'react-icons/fi'

const ExploreCounselor = () => {
  const upcomingSessions = [
    { name: 'Natali Craig', time: '10:30 pm', date: 'Feb 2, 2023', avatar: 'NC' },
    { name: 'Kate Morrison', time: '10:30 pm', date: 'Feb 2, 2023', avatar: 'KM' },
    { name: 'Drew Cano', time: '10:30 pm', date: 'Feb 2, 2023', avatar: 'DC' },
    { name: 'Orlando Diggs', time: '10:30 pm', date: 'Feb 2, 2023', avatar: 'OD' },
  ]

  return (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-0 mb-4 sm:mb-6">
        <h2 className="font-inter font-normal text-base leading-none tracking-[0%] text-black">
          Upcoming Sessions
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">View more</span>
          <FiArrowUpRight className="w-3 h-3 text-gray-500" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[300px]">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-inter font-normal text-xs leading-[18px] tracking-[0%] text-[#1C1C1C66]">
                Student
              </th>
              <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-inter font-normal text-xs leading-[18px] tracking-[0%] text-[#1C1C1C66]">
                Time
              </th>
              <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-inter font-normal text-xs leading-[18px] tracking-[0%] text-[#1C1C1C66]">
                Date
              </th>
              <th className="text-right py-2 sm:py-3 px-2 sm:px-4">
                <FiMoreVertical className="w-4 h-4 text-gray-400" />
              </th>
            </tr>
          </thead>
          <tbody>
            {upcomingSessions.map((session, index) => (
              <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 sm:py-3 px-2 sm:px-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                      {session.avatar}
                    </div>
                    <span className="font-inter font-normal text-sm leading-none text-black truncate">
                      {session.name}
                    </span>
                  </div>
                </td>
                <td className="py-2 sm:py-3 px-2 sm:px-4 font-inter font-normal text-xs leading-none text-gray-500">
                  {session.time}
                </td>
                <td className="py-2 sm:py-3 px-2 sm:px-4 font-inter font-normal text-xs leading-none text-gray-500">
                  {session.date}
                </td>
                <td className="py-2 sm:py-3 px-2 sm:px-4 text-right">
                  <FiMoreVertical className="w-4 h-4 text-gray-400" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ExploreCounselor
