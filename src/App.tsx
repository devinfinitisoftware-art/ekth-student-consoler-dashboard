import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoutes from "./pages/protextedRoutes";
import Layout from "./pages/layout";
import { Toaster } from "react-hot-toast";
import Login from "./components/login";
import ForgotPassword from "./components/forgot-password";
import ResetPassword from "./components/reset-password";

// Student Pages
import StudentDashboardPage from "./pages/student/Dashboard";
import StudentAppointmentsPage from "./pages/student/Appointments";
import StudentDocumentsPage from "./pages/student/Documents";
import StudentMessagesPage from "./pages/student/Messages";
import StudentBillingPage from "./pages/student/Billing";
import StudentNotificationsPage from "./pages/student/Notifications";
import StudentProfilePage from "./pages/student/Profile";

// Counselor Pages
import CounselorDashboardPage from "./pages/counselor/Dashboard";
import CounselorSessionsPage from "./pages/counselor/Sessions";
import CounselorDocumentsPage from "./pages/counselor/Documents";
import CounselorMessagesPage from "./pages/counselor/Messages";
import CounselorBillingPage from "./pages/counselor/Billing";
import CounselorNotificationsPage from "./pages/counselor/Notifications";
import CounselorProfilePage from "./pages/counselor/Profile";

function App() {
  return (
    <BrowserRouter>
      {/* <Toaster position="top-center" reverseOrder={false} /> */}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        <Route element={<ProtectedRoutes />}>
          <Route path="/" element={<Layout />}>
            {/* Student Routes */}
            <Route path="/student/dashboard" element={<StudentDashboardPage />} />
            <Route path="/student/appointments" element={<StudentAppointmentsPage />} />
            <Route path="/student/documents" element={<StudentDocumentsPage />} />
            <Route path="/student/messages" element={<StudentMessagesPage />} />
            <Route path="/student/billing" element={<StudentBillingPage />} />
            <Route path="/student/notifications" element={<StudentNotificationsPage />} />
            <Route path="/student/profile" element={<StudentProfilePage />} />
            
            {/* Counselor Routes */}
            <Route path="/counselor/dashboard" element={<CounselorDashboardPage />} />
            <Route path="/counselor/sessions" element={<CounselorSessionsPage />} />
            <Route path="/counselor/documents" element={<CounselorDocumentsPage />} />
            <Route path="/counselor/messages" element={<CounselorMessagesPage />} />
            <Route path="/counselor/billing" element={<CounselorBillingPage />} />
            <Route path="/counselor/notifications" element={<CounselorNotificationsPage />} />
            <Route path="/counselor/profile" element={<CounselorProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
