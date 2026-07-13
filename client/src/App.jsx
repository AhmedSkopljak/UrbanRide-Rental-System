import React, {useState} from 'react';
import Navbar from "./components/Navbar.jsx";
import {Route, Routes, useLocation} from "react-router-dom";
import Home from "./pages/Home.jsx";
import Cars from "./pages/Cars.jsx";
import CarDetails from "./pages/CarDetails.jsx";
import MyReservations from "./pages/MyReservations.jsx";

function App() {
    const [showLogin, setShowLogin] = useState(false);
    const isOwnerPath = useLocation().pathname.startsWith("/owner");
    return (
        <>
            {!isOwnerPath && <Navbar setShowLogin={setShowLogin} />}

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/cars" element={<Cars />} />
                <Route path="/car-details/:id" element={<CarDetails />} />
                <Route path="/my-reservations" element={<MyReservations />} />
            </Routes>
        </>
    );
}

export default App;