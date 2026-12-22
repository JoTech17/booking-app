import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { api } from "../api";

export default function Home() {
  const [businesses, setBusinesses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/businesses")
      .then(setBusinesses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        <h1 className="text-2xl font-bold">Book an appointment</h1>

        {loading && <p>Loading...</p>}
        {error && (
          <p className="bg-red-100 text-red-700 text-sm p-2 rounded">{error}</p>
        )}
        {!loading && !error && businesses.length === 0 && (
          <p className="text-gray-600">No businesses yet.</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {businesses.map((b) => (
            <Link
              key={b._id}
              to={`/business/${b._id}`}
              className="block bg-white p-4 rounded-xl shadow hover:shadow-md"
            >
              <h2 className="text-lg font-semibold text-blue-600">{b.name}</h2>
              <p className="text-sm text-gray-500 capitalize">{b.category}</p>
              <p className="text-sm">{b.address}</p>
              <p className="text-sm text-gray-500">
                Open {b.openTime} - {b.closeTime}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}