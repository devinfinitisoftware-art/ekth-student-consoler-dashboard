import Navbar from "../../../components/navbar"
import SessionsInfoCards from "../../../components/counselor/sessions/AppointmentInfoCards"
import SessionsRequests from "../../../components/counselor/sessions/SessionsRequests"
import SessionManagement from "../../../components/counselor/sessions/SessionManagement"

const SessionsPage = () => {
  return (
    <div className="flex flex-col max-w-7xl">
      <Navbar title="My Sessions" />
      <div className="bg-gray-50 min-h-screen">
        <SessionsInfoCards />
        
        {/* Sessions Requests Section */}
        {/* <SessionsRequests /> */}
        <SessionManagement/>
      </div>
    </div>
  )
}

export default SessionsPage
