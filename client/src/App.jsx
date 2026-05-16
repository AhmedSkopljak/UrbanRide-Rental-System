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
                <Route path="/" component={<Home />} />
                <Route path="/cars" component={<Cars />} />
                <Route path="/car-details/:id" component={<CarDetails />} />
                <Route path="/my-reservations" component={<MyReservations />} />
            </Routes>
        </>
    );
}

export default App;