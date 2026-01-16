import React from 'react'

const WelcomeStudent = () => {
  return (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 relative min-h-[200px] sm:min-h-[250px]">
      <div className="flex flex-col">
        {/* First Row - Title */}
        <div className="mb-2 sm:mb-4">
          <h2 className="font-inter-tight font-normal text-sm sm:text-base leading-none text-black">
            Welcome "Counselor"
          </h2>
        </div>
        
        <div className='text-sm font-poppins font-normal text-gray-500 max-w-xl'>
          Manage your school operations with ease. Stay updated on academics, attendance, finances and more all in one place, Let's keep shaping brighter future together!
        </div>
      </div>
      
      {/* Image positioned at bottom right corner - responsive */}
      <div className="absolute bottom-2 -right-4 sm:bottom-4 sm:-right-6 md:-right-8 lg:-right-10">
        <img 
          src="/dashboard/welcome-consellor.svg" 
          alt="Student illustration" 
          className="w-36 h-16 sm:w-52 sm:h-22 md:w-68 md:h-30 lg:w-[320px] lg:h-[135px]"
        />
      </div>
    </div>
  )
}

export default WelcomeStudent
