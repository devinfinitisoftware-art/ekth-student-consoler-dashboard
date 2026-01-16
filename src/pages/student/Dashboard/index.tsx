import { useEffect, useState } from "react";
import Navbar from "../../../components/navbar";
import InfoCards from "../../../components/student/Dashboard/InfoCards";
import WelcomeStudent from "../../../components/student/Dashboard/WelcomeStudent";
import ExploreCounselor from "../../../components/student/Dashboard/ExploreCounselor";
import DocumentRequests from "../../../components/student/Dashboard/DocumentRequests";
import SessionsStatus from "../../../components/student/Dashboard/SessionsStatus";
import { studentApi } from "../../../components/student/hooks/useStudentApi";

const DashboardPage = () => {
  const [fullName, setFullName] = useState<string>("Loading...");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await studentApi.getMe();

        const name = `${userData.fullName}`;
        setFullName(name || "User");
      } catch (error) {
        console.error("Failed to fetch user info:", error);
        setFullName("User");
      }
    };

    fetchUser();
  }, []);

  return (
    <div className="flex justify-center max-w-7xl flex-col">
      <Navbar title={`Hello, ${fullName}`} />
      <div className="bg-gray-50 min-h-screen">
        {/* Info Cards Row */}
        <InfoCards />

        {/* Welcome and Explore Counselor Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <WelcomeStudent />
          <ExploreCounselor />
        </div>

        {/* Document Requests and Sessions Status Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DocumentRequests />
          <SessionsStatus />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
