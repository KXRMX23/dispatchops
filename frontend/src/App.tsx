import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import DispatcherDashboard from "./pages/DispatcherDashboard";
import Drivers from "./pages/Drivers";
import Deliveries from "./pages/Deliveries";

function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = localStorage.getItem("dispatchops_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AdminRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = localStorage.getItem("dispatchops_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const storedUser = localStorage.getItem("dispatchops_user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (user?.role !== "ADMIN") {
      return <Navigate to="/dashboard" replace />;
    }
  } catch {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function DispatcherRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = localStorage.getItem("dispatchops_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const storedUser = localStorage.getItem("dispatchops_user");
    const user = storedUser ? JSON.parse(storedUser) : null;

  if (!["ADMIN", "DISPATCHER"].includes(user?.role)) {
  return <Navigate to="/dashboard" replace />;
}  
  } catch {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AdminDispatcherRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = localStorage.getItem("dispatchops_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const storedUser = localStorage.getItem("dispatchops_user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (!["ADMIN", "DISPATCHER"].includes(user?.role)) {
      return <Navigate to="/dashboard" replace />;
    }
  } catch {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/dispatcher"
          element={
            <DispatcherRoute>
              <DispatcherDashboard />
            </DispatcherRoute>
          }
        />

        <Route
          path="/drivers"
          element={
            <ProtectedRoute>
              <Drivers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/deliveries"
          element={
            <AdminDispatcherRoute>
              <Deliveries />
            </AdminDispatcherRoute>
          }
        />

        <Route
          path="/"
          element={
            <Navigate
              to={
                localStorage.getItem("dispatchops_token")
                  ? "/dashboard"
                  : "/login"
              }
              replace
            />
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;