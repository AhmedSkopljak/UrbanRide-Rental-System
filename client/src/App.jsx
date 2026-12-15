import React from 'react';
import Navbar from "./components/Navbar.jsx";
import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Cars from "./pages/Cars.jsx";
import CarDetails from "./pages/CarDetails.jsx";
import MyReservations from "./pages/MyReservations.jsx";
import MyProfile from "./pages/MyProfile.jsx";
import Footer from "./components/Footer.jsx";
import Layout from "./pages/admin/Layout.jsx";
import Dashboard from "./pages/admin/Dashboard.jsx";
import AddCar from "./pages/admin/AddCar.jsx";
import ManageCars from "./pages/admin/ManageCars.jsx";
import ManageReservations from "./pages/admin/ManageReservations.jsx";
import Login from "./components/Login.jsx";
import { Toaster } from "react-hot-toast";
import { useAppContext } from "./context/AppContext.jsx";
import { AdminOnlyRoute, PublicAndUserRoute } from "./components/RouteGuards.jsx";
import ManageUsers from "./pages/admin/ManageUsers.jsx";
import ManageNewsletter from "./pages/admin/ManageNewsletter.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import About from "./pages/About.jsx";
import NotFound from "./pages/NotFound.jsx";

function App() {
    const { showLogin, isAdmin } = useAppContext();
    const isAdminPath = useLocation().pathname.startsWith("/admin");

    return (
        <>
            <ScrollToTop />
            <Toaster />
            {showLogin && <Login />}
            {!isAdminPath && !isAdmin && <Navbar />}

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

            {!isAdminPath && !isAdmin && <Footer />}
        </>
    );
}

export default App;