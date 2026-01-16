import { Navigate, Outlet, useLocation } from "react-router-dom";

const ProtectedRoutes = () => {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("userRole");
  const location = useLocation();

  // if (!token) {
  //   return <Navigate to="/login" replace />;
  // }

  // Redirect to appropriate dashboard based on role if accessing root
  if (location.pathname === "/" && userRole) {
    if (userRole === "student") {
      return <Navigate to="/student/dashboard" replace />;
    } else if (userRole === "counselor") {
      return <Navigate to="/counselor/dashboard" replace />;
    }
  }

  // Redirect to login if no role is set
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoutes;


