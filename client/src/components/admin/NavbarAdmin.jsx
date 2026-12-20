import React from 'react';
import { useAppContext } from "../../context/AppContext.jsx";

function NavbarAdmin() {
    const { user, logout } = useAppContext();

    return (
        <header className="h-14 flex items-center justify-between px-4 sm:px-6 md:px-8 bg-white border-b border-slate-200/80 sticky top-0 z-50">
            <div className="flex items-center gap-2.5 select-none">
                <img src="/logo.svg" alt="UrbanRide" className="h-6 w-auto" />
                <span className="text-lg font-extrabold tracking-tight text-slate-900">
                    Urban<span className="text-primary">Ride</span>
                </span>
                <span className="hidden sm:inline-block ml-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    Admin
                </span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
                <p className="hidden sm:block text-xs font-medium text-slate-500">
                    Signed in as <span className="font-semibold text-slate-900">{user?.name || 'Admin'}</span>
                </p>

                <button
                    type="button"
                    onClick={logout}
                    className="cursor-pointer px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-colors"
                >
                    Logout
                </button>
            </div>
        </header>
    );
}

export default NavbarAdmin;