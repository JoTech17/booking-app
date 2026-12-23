import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const inputClass = "w-full border rounded p-2";

export default function Dashboard() {
  const { user } = useAuth();

  const [business, setBusiness] = useState(null);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [reloadServices, setReloadServices] = useState(0);
  const [reloadBookings, setReloadBookings] = useState(0);

  const [bizForm, setBizForm] = useState({
    name: "",
    category: "salon",
    address: "",
    phone: "",
    openTime: "09:00",
    closeTime: "18:00",
  });
  const [svcForm, setSvcForm] = useState({
    name: "",
    price: "",
    durationMinutes: "",
  });

  // Load the owner business
  useEffect(() => {
    api("/businesses/mine", { token: user.token })
      .then(setBusiness)
      .catch((err) => {
        if (err.message !== "No business found") setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [user.token]);

  // Load services
  useEffect(() => {
    if (!business) return;
    api(`/services/business/${business._id}`)
      .then(setServices)
      .catch((err) => setError(err.message));
  }, [business, reloadServices]);

  // Load bookings
  useEffect(() => {
    if (!business) return;
    api("/bookings/business", { token: user.token })
      .then(setBookings)
      .catch((err) => setError(err.message));
  }, [business, user.token, reloadBookings]);

  const handleCreateBusiness = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const created = await api("/businesses", {
        method: "POST",
        token: user.token,
        body: bizForm,
      });
      setBusiness(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api("/services", {
        method: "POST",
        token: user.token,
        body: {
          name: svcForm.name,
          price: Number(svcForm.price),
          durationMinutes: Number(svcForm.durationMinutes),
        },
      });
      setSvcForm({ name: "", price: "", durationMinutes: "" });
      setReloadServices((n) => n + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, status) => {
    if (status === "cancelled" && !window.confirm("Cancel this booking?")) return;
    setError("");
    setBusyId(id);
    try {
      await api(`/bookings/${id}/status`, {
        method: "PATCH",
        token: user.token,
        body: { status },
      });
      setReloadBookings((n) => n + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const updatePayment = async (id, paymentStatus) => {
    setError("");
    setBusyId(id);
    try {
      await api(`/bookings/${id}/payment`, {
        method: "PATCH",
        token: user.token,
        body: { paymentStatus },
      });
      setReloadBookings((n) => n + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const pending = bookings.filter((b) => b.status === "pending").length;
  const confirmed = bookings.filter((b) => b.status === "confirmed").length;
  const income = bookings
    .filter((b) => b.paymentStatus === "paid" && b.status !== "cancelled")
    .reduce((sum, b) => sum + (b.service?.price || 0), 0);

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar />
      <div className="max-w-3xl mx-auto p-4 space-y-5">
        {loading && <p>Loading...</p>}
        {error && (
          <p className="bg-red-100 text-red-700 text-sm p-2 rounded">{error}</p>
        )}

        {/* Show the create form when the owner has no business yet */}
        {!loading && !business && (
          <form
            onSubmit={handleCreateBusiness}
            className="bg-white p-4 rounded-xl shadow space-y-3"
          >
            <h1 className="text-xl font-bold text-blue-600">
              Create your business
            </h1>
            <input
              className={inputClass}
              placeholder="Business name"
              value={bizForm.name}
              onChange={(e) => setBizForm({ ...bizForm, name: e.target.value })}
              required
            />
            <select
              className={inputClass}
              value={bizForm.category}
              onChange={(e) =>
                setBizForm({ ...bizForm, category: e.target.value })
              }
            >
              <option value="salon">Salon</option>
              <option value="clinic">Clinic</option>
              <option value="tuition">Tuition centre</option>
              <option value="repair">Repair shop</option>
              <option value="other">Other</option>
            </select>
            <input
              className={inputClass}
              placeholder="Address"
              value={bizForm.address}
              onChange={(e) =>
                setBizForm({ ...bizForm, address: e.target.value })
              }
            />
            <input
              className={inputClass}
              placeholder="Phone"
              value={bizForm.phone}
              onChange={(e) => setBizForm({ ...bizForm, phone: e.target.value })}
            />
            <div className="flex gap-3">
              <label className="flex-1 text-sm">
                Opens at
                <input
                  type="time"
                  className={inputClass}
                  value={bizForm.openTime}
                  onChange={(e) =>
                    setBizForm({ ...bizForm, openTime: e.target.value })
                  }
                  required
                />
              </label>
              <label className="flex-1 text-sm">
                Closes at
                <input
                  type="time"
                  className={inputClass}
                  value={bizForm.closeTime}
                  onChange={(e) =>
                    setBizForm({ ...bizForm, closeTime: e.target.value })
                  }
                  required
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create business"}
            </button>
          </form>
        )}

        {business && (
          <>
            <div>
              <h1 className="text-2xl font-bold">{business.name}</h1>
              <p className="text-sm text-gray-500 capitalize">
                {business.category} | {business.address} | Open{" "}
                {business.openTime} - {business.closeTime}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white p-3 rounded-xl shadow text-center">
                <p className="text-2xl font-bold text-yellow-600">{pending}</p>
                <p className="text-xs text-gray-500">Pending</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow text-center">
                <p className="text-2xl font-bold text-green-600">{confirmed}</p>
                <p className="text-xs text-gray-500">Confirmed</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow text-center">
                <p className="text-2xl font-bold text-blue-600">₹{income}</p>
                <p className="text-xs text-gray-500">Paid income</p>
              </div>
            </div>

            <section className="bg-white p-4 rounded-xl shadow space-y-3">
              <h2 className="font-semibold">Services</h2>
              {services.length === 0 && (
                <p className="text-sm text-gray-500">No services yet.</p>
              )}
              <div className="space-y-2">
                {services.map((s) => (
                  <div
                    key={s._id}
                    className="flex justify-between border rounded p-2 text-sm"
                  >
                    <span className="font-medium">{s.name}</span>
                    <span className="text-gray-500">
                      ₹{s.price} | {s.durationMinutes} min
                    </span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddService}
                className="grid gap-2 sm:grid-cols-4"
              >
                <input
                  className={`${inputClass} sm:col-span-2`}
                  placeholder="Service name"
                  value={svcForm.name}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, name: e.target.value })
                  }
                  required
                />
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  placeholder="Price"
                  value={svcForm.price}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, price: e.target.value })
                  }
                  required
                />
                <input
                  type="number"
                  min="5"
                  className={inputClass}
                  placeholder="Minutes"
                  value={svcForm.durationMinutes}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, durationMinutes: e.target.value })
                  }
                  required
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="sm:col-span-4 bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  Add service
                </button>
              </form>
            </section>

            <section className="space-y-3">
              <h2 className="font-semibold">Bookings</h2>
              {bookings.length === 0 && (
                <p className="text-sm text-gray-500">No bookings yet.</p>
              )}
              {bookings.map((b) => {
                const isPaid = b.paymentStatus === "paid";
                const isCancelled = b.status === "cancelled";

                return (
                  <div
                    key={b._id}
                    className="bg-white p-4 rounded-xl shadow flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-blue-600">
                        {b.customer?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {b.customer?.email}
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
                      {!isCancelled && (
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            isPaid
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {isPaid ? "Paid" : "Unpaid"}
                        </span>
                      )}
                      {b.status === "pending" && (
                        <button
                          onClick={() => updateStatus(b._id, "confirmed")}
                          disabled={busyId === b._id}
                          className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                        >
                          Confirm
                        </button>
                      )}
                      {!isCancelled && !isPaid && (
                        <button
                          onClick={() => updatePayment(b._id, "paid")}
                          disabled={busyId === b._id}
                          className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                          Mark paid
                        </button>
                      )}
                      {!isCancelled && isPaid && (
                        <button
                          onClick={() => updatePayment(b._id, "unpaid")}
                          disabled={busyId === b._id}
                          className="text-sm bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600 disabled:opacity-50"
                        >
                          Mark unpaid
                        </button>
                      )}
                      {!isCancelled && (
                        <button
                          onClick={() => updateStatus(b._id, "cancelled")}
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
            </section>
          </>
        )}
      </div>
    </div>
  );
}