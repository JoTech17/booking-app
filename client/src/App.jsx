import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import BusinessPage from "./pages/BusinessPage";
import MyBookings from "./pages/MyBookings";
import Dashboard from "./pages/Dashboard";

// Customer pages: owners are redirected to the dashboard
function CustomerRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "owner") return <Navigate to="/dashboard" replace />;
  return children;
}

// Owner pages: customers are redirected to home
function OwnerRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "owner") return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <CustomerRoute>
            <Home />
          </CustomerRoute>
        }
      />
      <Route
        path="/business/:id"
        element={
          <CustomerRoute>
            <BusinessPage />
          </CustomerRoute>
        }
      />
      <Route
        path="/my-bookings"
        element={
          <CustomerRoute>
            <MyBookings />
          </CustomerRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <OwnerRoute>
            <Dashboard />
          </OwnerRoute>
        }
      />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}