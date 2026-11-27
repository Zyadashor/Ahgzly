import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 10000
});

// Attach JWT automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ownerToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Customer booking
export async function createBooking(booking) {
  const response = await api.post("/bookings", booking);
  return response.data;
}

// Owner login
export async function loginOwner(credentials) {
  const response = await api.post("/auth/login", credentials);

  localStorage.setItem(
    "ownerToken",
    response.data.data.token
  );

  return response.data;
}

// Get all bookings
export async function getBookings() {
  const response = await api.get("/bookings");
  return response.data;
}

// Complete booking
export async function completeBooking(id) {
  const response = await api.patch(`/bookings/${id}/complete`);
  return response.data;
}

// Owner logout
export function logoutOwner() {
  localStorage.removeItem("ownerToken");
}

export default api;