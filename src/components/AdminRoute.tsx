import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";

const AdminRoute = () => {
  const { user, loading } = useAuthStore();

  if (loading) {
    return <p style={{ padding: "1rem" }}>Ucitavanje...</p>;
  }

  if (!user) {
    return <Navigate to="/prijava" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
