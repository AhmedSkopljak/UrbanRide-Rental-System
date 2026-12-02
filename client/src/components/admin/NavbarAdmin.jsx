import React from 'react';
import { useAppContext } from "../../context/AppContext.jsx";

function NavbarAdmin() {
    const { user, logout } = useAppContext();

    return (
        <div className="flex items-center justify-between px-6 md:px-10 py-3.5 bg-white border-b border-slate-100 sticky top-0 z-50">
            <div className="flex items-center gap-3 select-none">
                <img src={'/logo.svg'} alt="UrbanRide Logo" className="h-7 w-auto" />
                <h1 className="text-xl font-bold tracking-tight text-slate-950 font-sans">
                    Urban<span className="text-indigo-600">Ride</span>
                </h1>
            </div>

            {/* Tekst dobrodošlice i Logout dugme */}
            <div className="flex items-center gap-4">
                <p className="hidden sm:block text-xs md:text-sm font-medium text-slate-500">
                    Welcome back, <span className="font-semibold text-slate-900">{user?.name}</span>
                </p>

                <button
                    onClick={logout}
                    className="cursor-pointer px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-sm transition-all duration-200"
                >
                    Logout
                </button>
            </div>
        </div>
    );
}

export default NavbarAdmin;