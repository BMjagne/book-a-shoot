import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function SessionsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sessionTypes, setSessionTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSession, setSelectedSession] = useState(null);

  useEffect(() => {
    let active = true;

    const loadSessionTypes = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await api.get("/session-types");
        if (active) {
          setSessionTypes(data.sessionTypes || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message || "Failed to load session packages."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadSessionTypes();

    return () => {
      active = false;
    };
  }, []);

  const handleBookClick = (sessionType) => {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }

    setSelectedSession(sessionType);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Session Packages
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Browse available shoot types, durations, and starting prices.
          </p>
        </div>

        {selectedSession && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
            Selected: <strong>{selectedSession.name}</strong> (booking modal can
            hook in here next)
          </div>
        )}
      </header>

      {loading && (
        <p className="text-sm text-gray-500">Loading session packages...</p>
      )}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && sessionTypes.length === 0 && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-600">
          No active session packages are available right now.
        </div>
      )}

      {!loading && !error && sessionTypes.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sessionTypes.map((session) => (
            <article
              key={session._id}
              className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {session.name}
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                  {session.description || "Studio or on-location photography session."}
                </p>
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Duration</span>
                  <span className="font-medium text-gray-900">
                    {session.defaultDurationMinutes} mins
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm">
                  <span className="text-gray-500">Base Price</span>
                  <span className="font-semibold text-gray-900">
                    {session.basePrice}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookClick(session)}
                  className="mt-4 w-full rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Book
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}