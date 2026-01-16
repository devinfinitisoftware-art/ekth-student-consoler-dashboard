import Navbar from "../../../components/navbar"
import InfoCards from "../../../components/counselor/Dashboard/InfoCards"
import WelcomeStudent from "../../../components/counselor/Dashboard/WelcomeStudent"
import ExploreCounselor from "../../../components/counselor/Dashboard/ExploreCounselor"
import SessionsStatus from "../../../components/counselor/Dashboard/SessionsStatus"

const DashboardPage = () => {
  return (
    <div className="flex flex-col max-w-7xl">
      <Navbar title="" />
      <div className=" bg-gray-50 min-h-screen">
      {/* Info Cards Row */}
      <InfoCards />
      
      {/* Welcome and Explore Counselor Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <WelcomeStudent />
        <ExploreCounselor />
      </div>
      
      {/* Student's Sessions Approvals Row */}
      <div className="grid grid-cols-1 gap-6">
        <SessionsStatus />
      </div>
    </div>
    </div>
  )
}

export default DashboardPage