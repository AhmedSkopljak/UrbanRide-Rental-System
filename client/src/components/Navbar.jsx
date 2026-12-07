import React, { useState, useEffect, useRef, useMemo } from 'react';
import { assets, menuLinks } from "../assets/assets.js";
import { useLocation, Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext.jsx";

function Navbar() {
    const { setShowLogin, user, logout, navigate, cars, currency } = useAppContext();

    const location = useLocation();
    const [open, setOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);

    const dropdownRef = useRef(null);
    const searchRef = useRef(null);

    useEffect(() => {
        setOpen(false);
        setProfileMenuOpen(false);
        setSearchDropdownOpen(false);
    }, [location.pathname]);

    // Zatvori profile i search dropdown klikom izvan menija
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setProfileMenuOpen(false);
            }
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setSearchDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Live filtriranje vozila za instant dropdown
    const matchedCars = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (q.length < 2 || !Array.isArray(cars)) return [];

        return cars
            .filter(car => {
                const fullName = `${car.brand || ''} ${car.model || ''}`.toLowerCase();
                const category = (car.category || '').toLowerCase();
                const city = (car.location || '').toLowerCase();
                const fuel = (car.fuelType || car.fuel_type || '').toLowerCase();
                return fullName.includes(q) || category.includes(q) || city.includes(q) || fuel.includes(q);
            })
            .slice(0, 5);
    }, [searchQuery, cars]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        setSearchDropdownOpen(false);
        setOpen(false);

        if (!trimmed) {
            navigate('/cars');
        } else {
            navigate(`/cars?search=${encodeURIComponent(trimmed)}`);
        }
        window.scrollTo(0, 0);
    };

    const handleMobileLoginClick = () => {
        setOpen(false);
        setShowLogin(true);
    };

    const handleMobileLogoutClick = () => {
        setOpen(false);
        logout();
    };

    const isProfileIncomplete =
        user && (!user.phoneNumber || !user.driverLicenseNumber || !user.licenseExpiryDate);

    const userInitials = (user?.name || 'U')
        .split(' ')
        .map(p => p[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <>
            <header
                className={`sticky top-0 z-50 border-b border-slate-200/70 backdrop-blur-md transition-colors duration-300 ${
                    location.pathname === "/" ? "bg-white/90" : "bg-white/95"
                }`}
            >
                <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 md:px-12 lg:px-16 h-16">
                    {/* LOGO */}
                    <Link
                        to="/"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 group shrink-0"
                    >
                        <img src={assets.logo} alt="logo" className="h-7 w-auto object-contain" />
                        <span className="text-xl font-extrabold tracking-tight text-slate-900">
                            Urban<span className="text-primary">Ride</span>
                        </span>
                    </Link>

                    {/* DESKTOP NAVIGACIJA (čist underline stil bez plavih krugova) */}
                    <nav className="hidden md:flex items-center gap-7 lg:gap-9">
                        {menuLinks.map((link, index) => {
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={index}
                                    to={link.path}
                                    className={`relative py-1 text-sm font-medium transition-colors duration-200 ${
                                        isActive
                                            ? "text-slate-950 font-semibold after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-[21px] after:h-[2px] after:bg-primary after:rounded-full"
                                            : "text-slate-500 hover:text-slate-950"
                                    }`}
                                >
                                    {link.name}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* DESKTOP DESNA STRANA: Search + Korisnički meni / Login */}
                    <div className="hidden md:flex items-center gap-4">
                        {/* Live Search */}
                        <div ref={searchRef} className="relative hidden lg:block w-60">
                            <form
                                onSubmit={handleSearchSubmit}
                                className="flex items-center gap-2 bg-slate-50/90 hover:bg-slate-100/80 border border-slate-200/80 px-3.5 py-1.5 rounded-xl transition-all focus-within:border-slate-400 focus-within:bg-white focus-within:shadow-xs"
                            >
                                <img src={assets.search_icon} alt="search" className="h-3.5 w-3.5 opacity-50 shrink-0" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onFocus={() => setSearchDropdownOpen(true)}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setSearchDropdownOpen(true);
                                    }}
                                    className="w-full bg-transparent outline-none placeholder-slate-400 text-slate-800 text-xs font-medium"
                                    placeholder="Search brand, model, city..."
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        className="text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
                                        title="Clear"
                                    >
                                        ✕
                                    </button>
                                )}
                            </form>

                            {/* Instant Search Dropdown */}
                            {searchDropdownOpen && searchQuery.trim().length >= 2 && (
                                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50 overflow-hidden">
                                    {matchedCars.length > 0 ? (
                                        <>
                                            <p className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                Matching Vehicles
                                            </p>
                                            <div className="divide-y divide-slate-50">
                                                {matchedCars.map(car => {
                                                    const carId = car.id ?? car._id;
                                                    return (
                                                        <button
                                                            key={carId}
                                                            type="button"
                                                            onClick={() => {
                                                                setSearchDropdownOpen(false);
                                                                setSearchQuery('');
                                                                navigate(`/car-details/${carId}`);
                                                                window.scrollTo(0, 0);
                                                            }}
                                                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 text-left transition-colors cursor-pointer"
                                                        >
                                                            <img
                                                                src={car.image || car.imageUrl}
                                                                alt={`${car.brand} ${car.model}`}
                                                                className="w-12 h-9 rounded-lg object-cover bg-slate-100 shrink-0"
                                                            />
                                                            <div className="min-w-0 flex-1">
                                                                <p className="text-xs font-bold text-slate-900 truncate">
                                                                    {car.brand} {car.model}
                                                                </p>
                                                                <p className="text-[11px] text-slate-400 truncate">
                                                                    {car.category} • {car.location}
                                                                </p>
                                                            </div>
                                                            <span className="text-xs font-bold text-slate-900 shrink-0">
                                                                {currency}{car.pricePerDay}/d
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleSearchSubmit}
                                                className="w-full text-center py-2.5 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-primary border-t border-slate-100 transition-colors cursor-pointer"
                                            >
                                                See all results for "{searchQuery.trim()}" →
                                            </button>
                                        </>
                                    ) : (
                                        <div className="px-4 py-5 text-center space-y-2">
                                            <p className="text-xs text-slate-500">
                                                No vehicles found for <span className="font-semibold text-slate-800">"{searchQuery.trim()}"</span>
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSearchDropdownOpen(false);
                                                    navigate('/cars');
                                                }}
                                                className="text-xs font-bold text-primary hover:underline cursor-pointer"
                                            >
                                                Browse all vehicles
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Korisnički profil ili Sign In */}
                        {user ? (
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    type="button"
                                    onClick={() => setProfileMenuOpen(prev => !prev)}
                                    className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                                >
                                    <div className="relative">
                                        {user.image ? (
                                            <img
                                                src={user.image}
                                                alt={user.name}
                                                className="size-7 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="size-7 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center">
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
                                    <span className="text-xs font-semibold text-slate-800 max-w-28 truncate">
                                        {user.name}
                                    </span>
                                    <svg className={`w-3.5 h-3.5 text-slate-400 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {profileMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50">
                                        <div className="px-4 py-2.5 border-b border-slate-100">
                                            <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                                            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => navigate('/profile')}
                                            className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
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
                                            className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                        >
                                            My Reservations
                                        </button>

                                        <div className="border-t border-slate-100 my-1" />

                                        <button
                                            type="button"
                                            onClick={logout}
                                            className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowLogin(true)}
                                className="cursor-pointer px-5 py-2 bg-slate-950 hover:bg-slate-800 text-xs font-semibold tracking-wide text-white rounded-xl transition-colors"
                            >
                                Sign In
                            </button>
                        )}
                    </div>

                    {/* MOBILNO MENU DUGME */}
                    <button
                        type="button"
                        className="md:hidden cursor-pointer p-2 -mr-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none"
                        aria-label="Toggle Menu"
                        onClick={() => setOpen(prev => !prev)}
                    >
                        {open ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        )}
                    </button>
                </div>

                {/* KOMPAKTAN MOBILNI DROPDOWN PANEL (ispod header-a) */}
                {open && (
                    <div className="md:hidden bg-white border-t border-slate-100 shadow-xl px-4 pt-3 pb-5 space-y-4">
                        {/* Pretraga na mobilnom */}
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 px-3.5 py-2 rounded-xl focus-within:border-slate-400 focus-within:bg-white"
                        >
                            <img src={assets.search_icon} alt="search" className="h-4 w-4 opacity-50 shrink-0" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-transparent outline-none placeholder-slate-400 text-slate-800 text-sm"
                                placeholder="Search brand, model, city..."
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
                                >
                                    ✕
                                </button>
                            )}
                        </form>

                        {/* Navigacijski linkovi bez plavih krugova */}
                        <nav className="flex flex-col space-y-1">
                            {menuLinks.map((link, index) => {
                                const isActive = location.pathname === link.path;
                                return (
                                    <Link
                                        key={index}
                                        to={link.path}
                                        onClick={() => setOpen(false)}
                                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                                            isActive
                                                ? "bg-slate-100 text-slate-950 font-semibold"
                                                : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                                        }`}
                                    >
                                        <span>{link.name}</span>
                                        {isActive && <span className="size-1.5 rounded-full bg-primary" />}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="border-t border-slate-100 pt-3">
                            {user ? (
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 px-2 py-1">
                                        {user.image ? (
                                            <img src={user.image} alt={user.name} className="size-9 rounded-full object-cover" />
                                        ) : (
                                            <div className="size-9 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                                                {userInitials}
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                                            <p className="text-xs text-slate-400 truncate">{user.email}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 pt-1">
                                        <Link
                                            to="/profile"
                                            onClick={() => setOpen(false)}
                                            className="text-center py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                                        >
                                            My Profile {isProfileIncomplete ? '•' : ''}
                                        </Link>
                                        <Link
                                            to="/my-reservations"
                                            onClick={() => setOpen(false)}
                                            className="text-center py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                                        >
                                            Reservations
                                        </Link>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleMobileLogoutClick}
                                        className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleMobileLoginClick}
                                    className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                                >
                                    Sign In
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* Zatamnjena pozadina iza otvorenog mobilnog menija */}
            {open && (
                <div
                    onClick={() => setOpen(false)}
                    className="md:hidden fixed inset-0 bg-slate-950/30 backdrop-blur-2xs z-40"
                />
            )}
        </>
    );
}

export default Navbar;