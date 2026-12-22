import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function BusinessPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

  const [business, setBusiness] = useState(null);
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [booking, setBooking] = useState(false);
  const [refresh, setRefresh] = useState(0);

  // Business and services load pannum
  useEffect(() => {
    Promise.all([api(`/businesses/${id}`), api(`/services/business/${id}`)])
      .then(([b, s]) => {
        setBusiness(b);
        setServices(s);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // Service and date select pannina, empty slots load pannum
  useEffect(() => {
    if (!serviceId || !date) return;
    api(`/bookings/slots?businessId=${id}&serviceId=${serviceId}&date=${date}`)
      .then(setSlots)
      .catch((err) => setError(err.message));
  }, [id, serviceId, date, refresh]);

  const handleServiceSelect = (sid) => {
    setServiceId(sid);
    setSlot("");
    setSlots([]);
    setMessage("");
    setError("");
  };

  const handleDateChange = (d) => {
    setDate(d);
    setSlot("");
    setSlots([]);
    setMessage("");
    setError("");
  };

  const handleBook = async () => {
    setError("");
    setMessage("");
    setBooking(true);
    try {
      await api("/bookings", {
        method: "POST",
        token: user.token,
        body: { serviceId, date, startTime: slot },
      });
      setMessage(`Booking requested for ${date} at ${slot}. Status: pending.`);
      setSlot("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBooking(false);
      setRefresh((n) => n + 1);
    }
  };

  const selected = services.find((s) => s._id === serviceId);

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />
      <div className="max-w-3xl mx-auto p-4 space-y-5">
        <Link to="/" className="text-blue-600 underline text-sm">
          Back to businesses
        </Link>

        {loading && <p>Loading...</p>}

        {business && (
          <div>
            <h1 className="text-2xl font-bold">{business.name}</h1>
            <p className="text-sm text-gray-500 capitalize">
              {business.category} | {business.address} | Open {business.openTime} -{" "}
              {business.closeTime}
            </p>
          </div>
        )}

        {error && (
          <p className="bg-red-100 text-red-700 text-sm p-2 rounded">{error}</p>
        )}
        {message && (
          <p className="bg-green-100 text-green-700 text-sm p-2 rounded">{message}</p>
        )}

        {business && (
          <>
            <section className="bg-white p-4 rounded-xl shadow space-y-3">
              <h2 className="font-semibold">1. Choose a service</h2>
              {services.length === 0 && (
                <p className="text-sm text-gray-500">No services added yet.</p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {services.map((s) => (
                  <button
                    key={s._id}
                    onClick={() => handleServiceSelect(s._id)}
                    className={`text-left p-3 rounded border ${
                      serviceId === s._id
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    <p className="font-medium">{s.name}</p>
                    <p className="text-sm text-gray-500">
                      ₹{s.price} | {s.durationMinutes} min
                    </p>
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-white p-4 rounded-xl shadow space-y-3">
              <h2 className="font-semibold">2. Choose a date</h2>
              <input
                type="date"
                value={date}
                min={today}
                onChange={(e) => handleDateChange(e.target.value)}
                className="border rounded p-2"
              />
            </section>

            {serviceId && (
              <section className="bg-white p-4 rounded-xl shadow space-y-3">
                <h2 className="font-semibold">3. Choose a time</h2>
                {slots.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No slots available for this date.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.map((t) => (
                      <button
                        key={t}
                        onClick={() => setSlot(t)}
                        className={`p-2 rounded border text-sm ${
                          slot === t
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white hover:border-blue-400"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {selected && slot && (
              <div className="bg-white p-4 rounded-xl shadow space-y-3">
                <p className="text-sm">
                  {selected.name} on <b>{date}</b> at <b>{slot}</b> (₹{selected.price})
                </p>
                <button
                  onClick={handleBook}
                  disabled={booking}
                  className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {booking ? "Booking..." : "Confirm booking"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}