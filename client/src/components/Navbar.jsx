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

    // Close dropdowns on outside click or Escape key
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setProfileMenuOpen(false);
            }
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setSearchDropdownOpen(false);
            }
        };
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
                setProfileMenuOpen(false);
                setSearchDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    // Lock body scroll while mobile drawer is open
    useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    // Live vehicle filtering for instant search dropdown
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
            <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 md:px-10 lg:px-16 h-16">
                    {/* LOGO */}
                    <Link
                        to="/"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 shrink-0"
                    >
                        <img src={assets.logo} alt="UrbanRide" className="h-7 w-auto object-contain" />
                        <span className="text-xl font-extrabold tracking-tight text-slate-900">
                            Urban<span className="text-primary">Ride</span>
                        </span>
                    </Link>

                    {/* DESKTOP NAVIGATION */}
                    <nav className="hidden md:flex items-center gap-5 lg:gap-8 h-full">
                        {menuLinks.map((link, index) => {
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={index}
                                    to={link.path}
                                    className={`relative h-full flex items-center text-sm whitespace-nowrap transition-colors duration-150 ${
                                        isActive
                                            ? "text-slate-950 font-semibold after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-primary"
                                            : "text-slate-500 font-medium hover:text-slate-950"
                                    }`}
                                >
                                    {link.name}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* DESKTOP & TABLET RIGHT SIDE */}
                    <div className="hidden md:flex items-center gap-3 lg:gap-4 shrink-0">
                        {/* Live Search (vidljiv već od tableta / md+) */}
                        <div ref={searchRef} className="relative w-44 lg:w-56 xl:w-64">
                            <form
                                onSubmit={handleSearchSubmit}
                                className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl transition-colors focus-within:border-primary focus-within:bg-white"
                            >
                                <img src={assets.search_icon} alt="" className="h-3.5 w-3.5 opacity-50 shrink-0" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onFocus={() => setSearchDropdownOpen(true)}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setSearchDropdownOpen(true);
                                    }}
                                    className="w-full min-w-0 bg-transparent outline-none placeholder-slate-400 text-slate-800 text-xs font-medium"
                                    placeholder="Search brand, model, city..."
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        className="text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
                                        aria-label="Clear search"
                                    >
                                        ✕
                                    </button>
                                )}
                            </form>

                            {/* Instant Search Dropdown */}
                            {searchDropdownOpen && searchQuery.trim().length >= 2 && (
                                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-lg py-2 z-50 overflow-hidden">
                                    {matchedCars.length > 0 ? (
                                        <>
                                            <p className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                Matching Vehicles
                                            </p>
                                            <div className="divide-y divide-slate-100">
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
                                                                loading="lazy"
                                                                decoding="async"
                                                                className="w-12 h-9 rounded-lg object-cover bg-slate-100 shrink-0"
                                                            />
                                                            <div className="min-w-0 flex-1">
                                                                <p className="text-xs font-semibold text-slate-900 truncate">
                                                                    {car.brand} {car.model}
                                                                </p>
                                                                <p className="text-[11px] text-slate-400 truncate">
                                                                    {car.category} · {car.location}
                                                                </p>
                                                            </div>
                                                            <span className="text-xs font-bold text-slate-900 shrink-0">
                                                                {currency}{Number(car.pricePerDay ?? 0).toFixed(2)}/d
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleSearchSubmit}
                                                className="w-full text-center py-2.5 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-primary border-t border-slate-100 transition-colors cursor-pointer"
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
                                                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                                            >
                                                Browse all vehicles
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* User profile or Sign In */}
                        {user ? (
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    type="button"
                                    onClick={() => setProfileMenuOpen(prev => !prev)}
                                    className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                                >
                                    <div className="relative">
                                        {user.image ? (
                                            <img
                                                src={user.image}
                                                alt={user.name}
                                                className="size-7 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="size-7 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center">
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
                                    <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-lg py-1.5 z-50">
                                        <div className="px-4 py-2.5 border-b border-slate-100">
                                            <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
                                            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => navigate('/profile')}
                                            className="w-full text-left px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                                        >
                                            <span>My Profile</span>
                                            {isProfileIncomplete && (
                                                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-amber-50 text-amber-700 rounded">
                                                    Incomplete
                                                </span>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => navigate('/my-reservations')}
                                            className="w-full text-left px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                        >
                                            My Reservations
                                        </button>

                                        <div className="border-t border-slate-100 my-1" />

                                        <button
                                            type="button"
                                            onClick={logout}
                                            className="w-full text-left px-4 py-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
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
                                className="cursor-pointer px-5 py-2 bg-primary hover:bg-primary-dull text-xs font-semibold text-white rounded-xl transition-colors whitespace-nowrap"
                            >
                                Sign In
                            </button>
                        )}
                    </div>

                    {/* MOBILE MENU BUTTON */}
                    <button
                        type="button"
                        className="md:hidden cursor-pointer p-2 -mr-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none"
                        aria-label="Toggle Menu"
                        aria-expanded={open}
                        onClick={() => setOpen(prev => !prev)}
                    >
                        {open ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        )}
                    </button>
                </div>

                {/* MOBILE DROPDOWN PANEL */}
                {open && (
                    <div className="md:hidden bg-white border-t border-slate-100 shadow-lg px-4 pt-3 pb-5 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
                        {/* Mobile search sa live rezultatima i Search dugmetom */}
                        <div className="space-y-2">
                            <form
                                onSubmit={handleSearchSubmit}
                                className="flex items-center gap-2 bg-slate-50 border border-slate-200 pl-3.5 pr-1.5 py-1.5 rounded-xl focus-within:border-primary focus-within:bg-white transition-colors"
                            >
                                <img src={assets.search_icon} alt="" className="h-4 w-4 opacity-50 shrink-0" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full min-w-0 bg-transparent outline-none placeholder-slate-400 text-slate-800 text-sm"
                                    placeholder="Search brand, model, city..."
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        className="text-slate-400 hover:text-slate-700 px-1 text-xs cursor-pointer shrink-0"
                                        aria-label="Clear search"
                                    >
                                        ✕
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    className="px-3 py-1.5 bg-primary hover:bg-primary-dull text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0"
                                >
                                    Search
                                </button>
                            </form>

                            {/* Mobile Instant Results */}
                            {searchQuery.trim().length >= 2 && (
                                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                                    {matchedCars.length > 0 ? (
                                        <div className="divide-y divide-slate-100">
                                            {matchedCars.map(car => {
                                                const carId = car.id ?? car._id;
                                                return (
                                                    <button
                                                        key={carId}
                                                        type="button"
                                                        onClick={() => {
                                                            setOpen(false);
                                                            setSearchQuery('');
                                                            navigate(`/car-details/${carId}`);
                                                            window.scrollTo(0, 0);
                                                        }}
                                                        className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50 text-left transition-colors cursor-pointer"
                                                    >
                                                        <img
                                                            src={car.image || car.imageUrl}
                                                            alt={`${car.brand} ${car.model}`}
                                                            loading="lazy"
                                                            decoding="async"
                                                            className="w-12 h-9 rounded-lg object-cover bg-slate-100 shrink-0"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-xs font-semibold text-slate-900 truncate">
                                                                {car.brand} {car.model}
                                                            </p>
                                                            <p className="text-[11px] text-slate-400 truncate">
                                                                {car.category} · {car.location}
                                                            </p>
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-900 shrink-0">
                                                            {currency}{Number(car.pricePerDay ?? 0).toFixed(2)}/d
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="px-4 py-3 text-center">
                                            <p className="text-xs text-slate-500">
                                                No vehicles found for <span className="font-semibold text-slate-800">"{searchQuery.trim()}"</span>
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Navigation links */}
                        <nav className="flex flex-col space-y-1">
                            {menuLinks.map((link, index) => {
                                const isActive = location.pathname === link.path;
                                return (
                                    <Link
                                        key={index}
                                        to={link.path}
                                        onClick={() => setOpen(false)}
                                        className={`px-3.5 py-2.5 rounded-xl text-sm transition-colors ${
                                            isActive
                                                ? "bg-primary/10 text-primary font-semibold"
                                                : "text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-950"
                                        }`}
                                    >
                                        {link.name}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="border-t border-slate-100 pt-3">
                            {user ? (
                                <div className="space-y-2.5">
                                    <div className="flex items-center gap-3 px-2 py-1">
                                        {user.image ? (
                                            <img src={user.image} alt={user.name} className="size-9 rounded-full object-cover" />
                                        ) : (
                                            <div className="size-9 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                                                {userInitials}
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                                            <p className="text-xs text-slate-400 truncate">{user.email}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <Link
                                            to="/profile"
                                            onClick={() => setOpen(false)}
                                            className="text-center py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                                        >
                                            My Profile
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
                                    className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-dull text-white text-sm font-semibold transition-colors cursor-pointer"
                                >
                                    Sign In
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* Dimmed backdrop behind open mobile menu */}
            {open && (
                <div
                    onClick={() => setOpen(false)}
                    className="md:hidden fixed inset-0 bg-slate-950/35 z-40"
                />
            )}
        </>
    );
}

export default Navbar;