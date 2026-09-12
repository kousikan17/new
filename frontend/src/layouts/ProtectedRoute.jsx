import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/public/Loader";

export default function ProtectedRoute({ adminPath }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950">
        <Loader label="Verifying session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`${adminPath}/login`} replace />;
  }

  return <Outlet />;
}
