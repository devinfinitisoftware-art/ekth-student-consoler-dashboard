import Navbar from "../../../components/navbar"
import AppointmentInfoCards from "../../../components/student/Appointments/AppointmentInfoCards"
import SessionsRequests from "../../../components/student/Appointments/SessionsRequests"

const AppointmentsPage = () => {
  return (
    <div className="flex justify-center flex-col">
      <Navbar title="My Sessions" />
      <div className="bg-gray-50 min-h-screen">
        {/* Info Cards Row */}
        <AppointmentInfoCards />
        
        {/* Sessions Requests Section */}
        <SessionsRequests />
      </div>
    </div>
  )
}

export default AppointmentsPage
