import React, { useState, useEffect, useRef } from 'react';
import { assets, menuLinks } from "../assets/assets.js";
import { useLocation, Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext.jsx";

function Navbar() {
    const { setShowLogin, user, logout, navigate } = useAppContext();

    const location = useLocation();
    const [open, setOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        setOpen(false);
        setProfileMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [open]);

    // Zatvori dropdown klikom izvan menija
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const isProfileIncomplete =
        user && (!user.phoneNumber || !user.driverLicenseNumber || !user.licenseExpiryDate);

    const userInitials = (user?.name || 'U')
        .split(' ')
        .map(p => p[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <header className={`sticky top-0 z-50 flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 text-gray-600 border-b border-gray-100/80 backdrop-blur-md transition-all duration-300
         ${location.pathname === "/" ? "bg-white/90" : "bg-white/95"}`}>

            {/* LOGO */}
            <Link to="/" className="flex items-center gap-2.5 group relative z-50">
                <img src={assets.logo} alt="logo" className="h-7 w-auto object-contain" />
                <h1 className="text-xl font-extrabold tracking-tight text-gray-900 group-hover:text-primary transition-colors duration-200">
                    Urban<span className="text-primary font-bold">Ride</span>
                </h1>
            </Link>

            {/* NAV LINKOVI & KONTROLE */}
            <div className={`
                fixed inset-0 h-screen w-full bg-white flex flex-col items-center justify-center gap-8 px-6 py-24 z-40 transition-all duration-300 ease-in-out
                ${open ? "flex opacity-100 pointer-events-auto" : "hidden opacity-0 pointer-events-none"}
                sm:flex sm:static sm:h-auto sm:w-auto sm:bg-transparent sm:flex-row sm:items-center sm:gap-6 md:gap-8 sm:p-0 sm:opacity-100 sm:pointer-events-auto
            `}>

                <nav className="flex flex-col sm:flex-row items-center gap-6 sm:gap-6 md:gap-8 w-full sm:w-auto text-center">
                    {menuLinks.map((link, index) => {
                        const isActive = location.pathname === link.path;
                        return (
                            <Link
                                key={index}
                                to={link.path}
                                className={`text-base sm:text-sm font-semibold tracking-wide transition-all duration-200 py-1.5 px-3 rounded-full
                                    ${isActive
                                    ? "text-primary bg-primary/5 sm:bg-primary/5"
                                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50/80"
                                }`}
                            >
                                {link.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden lg:flex items-center text-sm gap-2 bg-gray-50 hover:bg-gray-100/70 border border-gray-100 px-4 py-1.5 rounded-full max-w-56 transition-all focus-within:border-primary/30 focus-within:bg-white focus-within:shadow-sm">
                    <input
                        type="text"
                        className="w-full bg-transparent outline-none placeholder-gray-400 text-gray-800 text-xs font-medium"
                        placeholder="Search vehicles..."
                    />
                    <img src={assets.search_icon} alt="search" className="h-4 w-4 opacity-60" />
                </div>

                {/* KORISNIČKI MENI ILI LOGIN */}
                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 w-full sm:w-auto mt-4 sm:mt-0">
                    {user ? (
                        <div className="relative w-full sm:w-auto" ref={dropdownRef}>
                            {/* Desktop dropdown dugme */}
                            <button
                                type="button"
                                onClick={() => setProfileMenuOpen(prev => !prev)}
                                className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border border-gray-200/90 bg-white hover:bg-gray-50 transition-all cursor-pointer shadow-2xs"
                            >
                                <div className="relative">
                                    {user.image ? (
                                        <img
                                            src={user.image}
                                            alt={user.name}
                                            className="size-8 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="size-8 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                                            {userInitials}
                                        </div>
                                    )}
                                    {isProfileIncomplete && (
                                        <span
                                            title="Driver profile incomplete"
                                            className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-amber-500 ring-2 ring-white"
                                        />
                                    )}
                                </div>
                                <span className="text-xs font-semibold text-gray-800 max-w-28 truncate">
                                    {user.name}
                                </span>
                                <svg className={`w-3.5 h-3.5 text-gray-400 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {/* Desktop Dropdown Lista */}
                            {profileMenuOpen && (
                                <div className="hidden sm:block absolute right-0 mt-2 w-56 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-50">
                                    <div className="px-4 py-2.5 border-b border-gray-100">
                                        <p className="text-xs font-bold text-gray-900 truncate">{user.name}</p>
                                        <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => navigate('/profile')}
                                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center justify-between cursor-pointer"
                                    >
                                        <span>My Profile</span>
                                        {isProfileIncomplete && (
                                            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-700 rounded-md">
                                                Incomplete
                                            </span>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => navigate('/my-reservations')}
                                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                                    >
                                        My Reservations
                                    </button>

                                    <div className="border-t border-gray-100 my-1" />

                                    <button
                                        type="button"
                                        onClick={logout}
                                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                                    >
                                        Logout
                                    </button>
                                </div>
                            )}

                            {/* Mobilni meni linkovi */}
                            <div className="flex sm:hidden flex-col items-center gap-3 w-full">
                                <Link
                                    to="/profile"
                                    className="w-full text-center py-2.5 rounded-full border border-gray-200 text-sm font-semibold text-gray-800"
                                >
                                    My Profile {isProfileIncomplete ? '•' : ''}
                                </Link>
                                <button
                                    onClick={logout}
                                    className="w-full cursor-pointer px-6 py-2.5 bg-primary hover:bg-primary-dull text-sm font-semibold tracking-wide text-white rounded-full shadow-md"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button
                            onClick={() => setShowLogin(true)}
                            className="w-full sm:w-auto cursor-pointer px-6 sm:px-8 py-2.5 sm:py-2 bg-primary hover:bg-primary-dull text-sm font-semibold tracking-wide text-white rounded-full shadow-md hover:shadow-lg hover:shadow-primary/10 transition-all duration-200"
                        >
                            Login
                        </button>
                    )}
                </div>
            </div>

            <button
                className="sm:hidden cursor-pointer p-2 -mr-2 text-gray-700 hover:text-primary transition-colors z-50 relative focus:outline-none"
                aria-label="Menu"
                onClick={() => setOpen(!open)}
            >
                <div className="w-6 h-5 flex flex-col justify-between items-end relative">
                    <span className={`h-0.5 bg-current rounded transition-all duration-300 ${open ? "w-6 rotate-45 translate-y-2" : "w-6"}`}></span>
                    <span className={`h-0.5 bg-current rounded transition-all duration-300 ${open ? "w-0 opacity-0" : "w-4"}`}></span>
                    <span className={`h-0.5 bg-current rounded transition-all duration-300 ${open ? "w-6 -rotate-45 -translate-y-2.5" : "w-5"}`}></span>
                </div>
            </button>
        </header>
    );
}

export default Navbar;