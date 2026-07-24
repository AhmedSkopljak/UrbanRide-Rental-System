import React, {useState} from 'react';
import Navbar from "./components/Navbar.jsx";
import {Route, Routes, useLocation} from "react-router-dom";
import Home from "./pages/Home.jsx";
import Cars from "./pages/Cars.jsx";
import CarDetails from "./pages/CarDetails.jsx";
import MyReservations from "./pages/MyReservations.jsx";
import Footer from "./components/Footer.jsx";
import Layout from "./pages/admin/Layout.jsx";
import Dashboard from "./pages/admin/Dashboard.jsx";
import AddCar from "./pages/admin/AddCar.jsx";
import ManageCars from "./pages/admin/ManageCars.jsx";
import ManageReservations from "./pages/admin/ManageReservations.jsx";
import Login from "./components/Login.jsx";

function App() {
    const [showLogin, setShowLogin] = useState(false);
    const isOwnerPath = useLocation().pathname.startsWith("/admin");
    return (
        <>
            {showLogin && <Login setShowLogin={setShowLogin}/>}
            {!isOwnerPath && <Navbar setShowLogin={setShowLogin} />}

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/cars" element={<Cars />} />
                <Route path="/car-details/:id" element={<CarDetails />} />
                <Route path="/my-reservations" element={<MyReservations />} />
                <Route path="/admin" element={<Layout/>}>
                    <Route index element={<Dashboard />} />
                    <Route path="add-car" element={<AddCar />} />
                    <Route path="manage-cars" element={<ManageCars />} />
                    <Route path="manage-reservations" element={<ManageReservations />} />
                </Route>
            </Routes>

            {!isOwnerPath && <Footer />}
        </>
    );
}

export default App;