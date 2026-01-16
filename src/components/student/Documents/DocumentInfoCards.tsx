import React from 'react'
import { FiFolder } from 'react-icons/fi'

const DocumentInfoCards = () => {
  return (
    <div className="grid grid-cols-1 mt-5 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
       {/* Add Documents Card */}
       <div className="bg-[#5B7C99] rounded-xl p-6 shadow-sm">
        <div className="font-poppins font-normal text-[26px] leading-none text-white mb-2">
          Upload
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-white">
            Add Documents
          </div>
          <FiFolder className="w-6 h-6 text-white" />
        </div>
      </div> 
      
      {/* All Documents Card */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="font-poppins font-normal text-[26px] leading-none text-[#5B7C99] mb-2">
          1030
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-gray-700">
            All Documents
          </div>
          <FiFolder className="w-6 h-6 text-[#5B7C99]" />
        </div>
      </div>

      {/* Upload Documents Card */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="font-poppins font-normal text-[26px] leading-none text-[#5B7C99] mb-2">
          600
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-gray-700">
            Upload Documents
          </div>
          <FiFolder className="w-6 h-6 text-[#5B7C99]" />
        </div>
      </div>

      {/* Shared with Counselor Card */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="font-poppins font-normal text-[26px] leading-none text-[#5B7C99] mb-2">
          86
        </div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none text-gray-700">
            Shared with Counselor
          </div>
          <FiFolder className="w-6 h-6 text-[#5B7C99]" />
        </div>
      </div>
     
    </div>
  )
}

export default DocumentInfoCards