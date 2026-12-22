import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isOwner = user.role === "owner";

  return (
    <nav className="bg-white shadow">
      <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-2 p-4">
        <Link
          to={isOwner ? "/dashboard" : "/"}
          className="text-xl font-bold text-blue-600"
        >
          Booking App
        </Link>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {isOwner ? (
            <Link to="/dashboard" className="text-gray-700 hover:text-blue-600">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/" className="text-gray-700 hover:text-blue-600">
                Businesses
              </Link>
              <Link
                to="/my-bookings"
                className="text-gray-700 hover:text-blue-600"
              >
                My Bookings
              </Link>
            </>
          )}
          <span className="text-gray-500">
            {user.name} ({user.role})
          </span>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}