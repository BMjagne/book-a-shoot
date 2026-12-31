import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors ${
    isActive ? "text-black underline underline-offset-4" : "text-gray-600 hover:text-black"
  }`;

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/sessions" className="text-base font-semibold tracking-tight text-gray-900">
          Studio Bookings
        </Link>

        <nav className="flex flex-wrap items-center gap-5">
          <NavLink to="/sessions" className={linkClass}>
            Sessions
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/bookings" className={linkClass}>
                Bookings
              </NavLink>
              <NavLink to="/gallery" className={linkClass}>
                Gallery
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink to="/admin/gallery" className={linkClass}>
              Admin Upload
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <span className="hidden text-xs text-gray-500 sm:inline">
                {user?.name} ({user?.role})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}