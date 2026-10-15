import React from 'react';
import { dummyAdminData } from "../../assets/assets.js";
import { Link } from "react-router-dom";
import {useAppContext} from "../../context/AppContext.jsx";

function NavbarAdmin() {
    const {user} = useAppContext();

    return (
        <div className="flex items-center justify-between px-6 md:px-10 py-3.5 bg-white border-b border-slate-100 sticky top-0 z-50">
            {/* Logo + Naziv brenda */}
            <Link to='/' className="flex items-center gap-3 group">
                <img src={'/logo.svg'} alt="UrbanRide Logo" className="h-7 w-auto transition-transform duration-300 group-hover:scale-105" />
                <h1 className="text-xl font-bold tracking-tight text-slate-950 font-sans">
                    Urban<span className="text-indigo-600">Ride</span>
                </h1>
            </Link>

            {/* Tekst dobrodošlice s mikro-bedžom */}
            <div className="flex items-center gap-3">
                <p className="text-xs md:text-sm font-medium text-slate-500">
                    Welcome back, <span className="font-semibold text-slate-900">{user?.name}</span>
                </p>
            </div>
        </div>
    );
}

export default NavbarAdmin;