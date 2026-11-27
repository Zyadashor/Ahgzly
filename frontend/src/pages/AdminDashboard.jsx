import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getBookings,
  completeBooking,
  logoutOwner
} from "../services/api";

const BARBERS = ["Ashor", "Elsawy", "Momen"];

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [completingId, setCompletingId] = useState(null);

  const fetchBookings = async () => {
    try {
      const response = await getBookings();
      setBookings(response.data || []);
      setError("");
    } catch (err) {
      if (err.response?.status === 401) {
        logoutOwner();
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Failed to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();

    const interval = setInterval(fetchBookings, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleComplete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to finish this booking?"
    );

    if (!confirmed) return;

    try {
      setCompletingId(id);

      await completeBooking(id);

      await fetchBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to complete booking."
      );
    } finally {
      setCompletingId(null);
    }
  };

  const handleLogout = () => {
    logoutOwner();
    navigate("/admin/login");
  };

  const waitingBookings = bookings.filter(
    (booking) => booking.status === "WAITING"
  );

  const completedBookings = bookings.filter(
    (booking) => booking.status === "COMPLETED"
  );

  const getBarberBookings = (barber) =>
    bookings
      .filter(
        (booking) =>
          booking.barberName === barber &&
          booking.status === "WAITING"
      )
      .sort(
        (a, b) =>
          new Date(a.createdAt) - new Date(b.createdAt) ||
          a.id - b.id
      );

  if (loading) {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Ahgzly Dashboard</h1>
          <p>Owner Control Panel</p>
        </div>

        <div className="header-actions">
          <button onClick={fetchBookings}>Refresh</button>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {error && <div className="dashboard-error">{error}</div>}

      <section className="stats-grid">
        <div className="stat-card">
          <h3>Total Bookings</h3>
          <strong>{bookings.length}</strong>
        </div>

        <div className="stat-card">
          <h3>Waiting</h3>
          <strong>{waitingBookings.length}</strong>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <strong>{completedBookings.length}</strong>
        </div>

        <div className="stat-card">
          <h3>Barbers</h3>
          <strong>{BARBERS.length}</strong>
        </div>
      </section>

      <section className="barbers-section">
        <h2>Barbers & Queues</h2>

        <div className="barbers-grid">
          {BARBERS.map((barber) => {
            const queue = getBarberBookings(barber);
            const currentCustomer = queue[0];
            const nextCustomer = queue[1];

            return (
              <div className="barber-card" key={barber}>
                <div className="barber-header">
                  <h3>{barber}</h3>
                  <span>{queue.length} Waiting</span>
                </div>

                <div className="current-customer">
                  <small>Current Customer</small>

                  {currentCustomer ? (
                    <>
                      <h4>{currentCustomer.name}</h4>
                      <p>{currentCustomer.phoneNumber}</p>

                      <button
                        className="finish-button"
                        onClick={() =>
                          handleComplete(currentCustomer.id)
                        }
                        disabled={completingId === currentCustomer.id}
                      >
                        {completingId === currentCustomer.id
                          ? "Finishing..."
                          : "Finish Booking"}
                      </button>
                    </>
                  ) : (
                    <p>No waiting customers</p>
                  )}
                </div>

                <div className="next-customer">
                  <small>Next Customer</small>

                  {nextCustomer ? (
                    <h4>{nextCustomer.name}</h4>
                  ) : (
                    <p>No next customer</p>
                  )}
                </div>

                <div className="queue-list">
                  <h4>Full Queue</h4>

                  {queue.length === 0 ? (
                    <p>Queue is empty</p>
                  ) : (
                    queue.map((booking, index) => (
                      <div className="queue-item" key={booking.id}>
                        <span>{index + 1}</span>

                        <div>
                          <strong>{booking.name}</strong>
                          <small>{booking.phoneNumber}</small>
                        </div>

                        <span>#{booking.id}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="all-bookings-section">
        <h2>All Bookings</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Barber</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>#{booking.id}</td>
                  <td>{booking.name}</td>
                  <td>{booking.phoneNumber}</td>
                  <td>{booking.barberName}</td>
                  <td>
                    <span className={`status ${booking.status.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    {new Date(booking.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {bookings.length === 0 && (
            <p className="empty-bookings">No bookings found.</p>
          )}
        </div>
      </section>
    </div>
  );
}