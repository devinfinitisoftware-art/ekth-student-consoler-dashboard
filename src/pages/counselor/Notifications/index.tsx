import Navbar from "../../../components/navbar"
import NotificationList from "../../../components/counselor/Notifications/NotificationList"

const NotificationsPage = () => {
  return (
    <div className="flex flex-col max-w-7xl">
      <Navbar title="Notifications" />
      <div className="bg-gray-50 min-h-screen">
        {/* Notification List Section */}
        <NotificationList />
      </div>
    </div>
  )
}

export default NotificationsPage
