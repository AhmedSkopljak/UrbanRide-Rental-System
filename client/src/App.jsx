import React, { Suspense, lazy } from 'react';
import { Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import Home from "./pages/Home.jsx";
import { useAppContext } from "./context/AppContext.jsx";
import { AdminOnlyRoute, PublicAndUserRoute } from "./components/RouteGuards.jsx";

// Lazy load secondary public & user pages
const Cars = lazy(() => import("./pages/Cars.jsx"));
const CarDetails = lazy(() => import("./pages/CarDetails.jsx"));
const MyReservations = lazy(() => import("./pages/MyReservations.jsx"));
const MyProfile = lazy(() => import("./pages/MyProfile.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));
const Login = lazy(() => import("./components/Login.jsx"));

// Lazy load entire admin panel (only downloaded when an admin visits /admin)
const Layout = lazy(() => import("./pages/admin/Layout.jsx"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard.jsx"));
const AddCar = lazy(() => import("./pages/admin/AddCar.jsx"));
const ManageCars = lazy(() => import("./pages/admin/ManageCars.jsx"));
const ManageReservations = lazy(() => import("./pages/admin/ManageReservations.jsx"));
const ManageUsers = lazy(() => import("./pages/admin/ManageUsers.jsx"));
const ManageNewsletter = lazy(() => import("./pages/admin/ManageNewsletter.jsx"));

const PageLoader = () => (
    <div className="min-h-[60vh] flex items-center justify-center">
        <div className="size-6 rounded-full border-2 border-slate-200 border-t-slate-900 animate-spin" />
    </div>
);

function App() {
    const { showLogin, isAdmin } = useAppContext();
    const isAdminPath = useLocation().pathname.startsWith("/admin");

    return (
        <>
            <ScrollToTop />
            <Toaster />
            {showLogin && (
                <Suspense fallback={null}>
                    <Login />
                </Suspense>
            )}
            {!isAdminPath && !isAdmin && <Navbar />}

            <Suspense fallback={<PageLoader />}>
                <Routes>
                    {/* Javne i korisničke rute (Admin se automatski prebacuje na /admin) */}
                    <Route element={<PublicAndUserRoute />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/cars" element={<Cars />} />
                        <Route path="/car-details/:id" element={<CarDetails />} />
                        <Route path="/my-reservations" element={<MyReservations />} />
                        <Route path="/profile" element={<MyProfile />} />
                    </Route>

                    {/* Admin rute (Gosti i obični korisnici se automatski prebacuju na /) */}
                    <Route element={<AdminOnlyRoute />}>
                        <Route path="/admin" element={<Layout />}>
                            <Route index element={<Dashboard />} />
                            <Route path="add-car" element={<AddCar />} />
                            <Route path="manage-cars" element={<ManageCars />} />
                            <Route path="manage-reservations" element={<ManageReservations />} />
                            <Route path="manage-users" element={<ManageUsers />} />
                            <Route path="newsletter" element={<ManageNewsletter />} />
                        </Route>
                    </Route>

                    {/* Catch-all 404 ruta za sve nepostojeće URL-ove */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </Suspense>

            {!isAdminPath && !isAdmin && <Footer />}
        </>
    );
}

export default App;