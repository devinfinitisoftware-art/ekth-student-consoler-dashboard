import { FiVideo } from 'react-icons/fi'

const InfoCards = () => {
  return (
    <div className="grid grid-cols-1 mt-6 md:grid-cols-3 gap-6 mb-6 max-w-5xl">
      {/* Upcoming Sessions Card */}
      <div className="bg-[#5B7C99] rounded-xl p-6 text-white">
        <div className="font-poppins font-normal text-[26px] leading-none tracking-[0%] text-white mb-2">10:30 pm</div>
        <div className="flex items-center justify-between">
          <div className="font-inter font-normal text-base leading-none tracking-[0%] text-white">Upcoming Sessions</div>
          <FiVideo className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  )
}

export default InfoCards
