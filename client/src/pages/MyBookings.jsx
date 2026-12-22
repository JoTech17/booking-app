import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function MyBookings() {
  const { user } = useAuth();
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api("/bookings/my", { token: user.token })
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user.token, reload]);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    setError("");
    setBusyId(id);
    try {
      await api(`/bookings/${id}/status`, {
        method: "PATCH",
        token: user.token,
        body: { status: "cancelled" },
      });
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        <h1 className="text-2xl font-bold">My Bookings</h1>
        <p className="text-sm text-gray-500">
          Payment is collected at the shop. The owner marks it as paid.
        </p>

        {loading && <p>Loading...</p>}
        {error && (
          <p className="bg-red-100 text-red-700 text-sm p-2 rounded">{error}</p>
        )}
        {!loading && !error && bookings.length === 0 && (
          <p className="text-gray-600">You have no bookings yet.</p>
        )}

        <div className="space-y-3">
          {bookings.map((b) => {
            const isPaid = b.paymentStatus === "paid";
            const canCancel = b.status !== "cancelled" && b.date >= today;

            return (
              <div
                key={b._id}
                className="bg-white p-4 rounded-xl shadow flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-blue-600">
                    {b.business?.name}
                  </p>
                  <p className="text-sm">
                    {b.service?.name} | ₹{b.service?.price}
                  </p>
                  <p className="text-sm text-gray-500">
                    {b.date} | {b.startTime} - {b.endTime}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs px-2 py-1 rounded capitalize ${
                      statusStyles[b.status]
                    }`}
                  >
                    {b.status}
                  </span>
                  {b.status !== "cancelled" && (
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        isPaid
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {isPaid ? "Paid" : "Pay at shop"}
                    </span>
                  )}
                  {canCancel && (
                    <button
                      onClick={() => handleCancel(b._id)}
                      disabled={busyId === b._id}
                      className="text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}