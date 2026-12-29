
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import AdminRoute from "./components/AdminRoute";
import ProviderRoute from "./components/ProviderRoute";

import "./index.css";

// Lazy-loaded pages
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminSettings = lazy(() => import("./pages/AdminSettings"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Booking = lazy(() => import("./pages/Booking"));
const Bookings = lazy(() => import("./pages/Bookings"));
const Customers = lazy(() => import("./pages/Customers"));
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/login"));
const MyBookings = lazy(() => import("./pages/MyBookings"));
const Profile = lazy(() => import("./pages/Profile"));
const Reviews = lazy(() => import("./pages/Reviews"));
const ServiceDetails = lazy(() => import("./pages/ServiceDetails"));
const Notifications = lazy(() => import("./pages/Notifications"));
const ProviderManagement = lazy(() => import("./pages/ProviderManagement"));
const ProviderDashboard = lazy(() => import("./pages/ProviderDashboard"));
const ProviderLogin = lazy(() => import("./pages/ProviderLogin"));

function App() {
  return (
    <Suspense
      fallback={
        <div className="app-loading-screen">
          <div className="app-loading-spinner"></div>
          <p>Loading NEXORA...</p>
        </div>
      }
    >
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/services/:id" element={<ServiceDetails />} />
        <Route path="/booking/:id" element={<Booking />} />
        <Route path="/login" element={<Login />} />
        <Route path="/provider/login" element={<ProviderLogin />} />

        {/* PROTECTED CUSTOMER ROUTES */}
        <Route element={<ProtectedRoute />}>
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        {/* PROTECTED PROVIDER ROUTES */}
        <Route element={<ProviderRoute />}>
          <Route
            path="/provider/dashboard"
            element={<ProviderDashboard />}
          />
        </Route>

        {/* PROTECTED ADMIN ROUTES */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/customers" element={<Customers />} />
            <Route path="/admin/bookings" element={<Bookings />} />
            <Route path="/admin/analytics" element={<Analytics />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/admin/reviews" element={<Reviews />} />
            <Route
              path="/admin/providers"
              element={<ProviderManagement />}
            />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
