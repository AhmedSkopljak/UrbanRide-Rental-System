import React, { useEffect, useRef, useState } from 'react';
import { assets, cityList } from "../assets/assets.js";
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

function Hero() {
    const navigate = useNavigate();
    const today = new Date().toISOString().split("T")[0];

    const [pickupLocation, setPickupLocation] = useState('');
    const [pickupDate, setPickupDate] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [locationOpen, setLocationOpen] = useState(false);

    const dropdownRef = useRef(null);

    // Close custom dropdown when clicking outside of it
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setLocationOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();

        if (!pickupLocation) {
            toast.error("Please select a pickup location.");
            setLocationOpen(true);
            return;
        }

        if (!pickupDate || !returnDate) {
            toast.error("Please select pickup and return dates.");
            return;
        }

        if (returnDate < pickupDate) {
            toast.error("Return date must be after pickup date.");
            return;
        }

        const params = new URLSearchParams({
            pickupLocation,
            pickupDate,
            returnDate
        });

        navigate(`/cars?${params.toString()}`);
        window.scrollTo(0, 0);
    };

    return (
        <section
            className="min-h-[90vh] lg:min-h-screen w-full flex flex-col justify-between px-4 sm:px-8 md:px-16 lg:px-28 xl:px-32 relative bg-cover bg-center bg-no-repeat bg-[image:var(--bg-phone)] md:bg-[image:var(--bg-tablet)] lg:bg-[image:var(--bg-desktop)] pt-28 pb-10 lg:py-16"
            style={{
                '--bg-phone': `url(${assets.hero_background_phone})`,
                '--bg-tablet': `url(${assets.hero_background_tablet})`,
                '--bg-desktop': `url(${assets.hero_background_desktop})`,
            }}
        >
            {/* Subtle, natural contrast behind text only so the image isn't washed out by white */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/25 via-transparent to-slate-950/35 lg:bg-gradient-to-r lg:from-white/55 lg:via-white/15 lg:to-transparent pointer-events-none z-0"></div>

            {/* Empty top spacer on desktop to vertically center the main block */}
            <div className="hidden lg:block"></div>

            {/* Main block: Heading + Search form */}
            <div className="relative z-10 w-full max-w-4xl mx-auto lg:mx-0 flex flex-col items-center lg:items-start text-center lg:text-left my-auto">
                <div className="mb-6 md:mb-8 space-y-2.5 max-w-xl">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                        Car Rental & Mobility
                    </p>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                        Your Premium Ride <span className="text-primary">Awaits</span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-700 max-w-md font-medium lg:mx-0 mx-auto">
                        Choose your city and travel dates to find available vehicles ready for pickup.
                    </p>
                </div>

                {/* Compact Search Bar */}
                <form
                    onSubmit={handleSearch}
                    className="w-full max-w-md md:max-w-3xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_18px_45px_rgba(15,23,42,0.12)] rounded-2xl md:rounded-full p-2 flex flex-col md:flex-row items-stretch md:items-center gap-1.5 md:gap-0"
                >
                    {/* Custom Location Dropdown (prevents sticking to the screen edge) */}
                    <div ref={dropdownRef} className="relative flex-1 min-w-0">
                        <button
                            type="button"
                            onClick={() => setLocationOpen(prev => !prev)}
                            className={`w-full flex flex-col items-start px-4 md:px-5 py-2 rounded-xl md:rounded-full transition-colors text-left cursor-pointer ${
                                locationOpen ? 'bg-slate-100/80' : 'hover:bg-slate-50'
                            }`}
                        >
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Location
                            </span>
                            <div className="w-full flex items-center justify-between gap-2 mt-0.5">
                                <span className={`text-xs sm:text-sm font-semibold truncate ${
                                    pickupLocation ? 'text-slate-900' : 'text-slate-400'
                                }`}>
                                    {pickupLocation || 'Select city'}
                                </span>
                                <svg
                                    className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                                        locationOpen ? 'rotate-180 text-primary' : ''
                                    }`}
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </button>

                        {/* Custom Menu List */}
                        {locationOpen && (
                            <div className="absolute left-0 right-0 md:right-auto md:w-60 top-full mt-2 bg-white border border-slate-200/90 rounded-2xl shadow-xl shadow-slate-900/10 py-2 px-1.5 z-30 max-h-60 overflow-y-auto">
                                <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Available Locations
                                </p>
                                {cityList.map((city) => {
                                    const isSelected = pickupLocation === city;
                                    return (
                                        <button
                                            key={city}
                                            type="button"
                                            onClick={() => {
                                                setPickupLocation(city);
                                                setLocationOpen(false);
                                            }}
                                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer text-left ${
                                                isSelected
                                                    ? 'bg-primary/10 text-primary'
                                                    : 'text-slate-700 hover:bg-slate-50'
                                            }`}
                                        >
                                            <span className="flex items-center gap-2">
                                                <img src={assets.location_icon} alt="" className="w-3.5 h-3.5 opacity-60" />
                                                <span>{city}</span>
                                            </span>
                                            {isSelected && (
                                                <svg className="w-3.5 h-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="hidden md:block h-7 w-px bg-slate-200 shrink-0"></div>
                    <div className="md:hidden h-px w-full bg-slate-100"></div>

                    {/* Pick-up Date */}
                    <div className="flex flex-col flex-1 items-start px-4 md:px-5 py-2 rounded-xl md:rounded-full hover:bg-slate-50 transition-colors">
                        <label
                            htmlFor="pickup-date"
                            className="text-[10px] font-bold text-slate-400 uppercase tracking-wider"
                        >
                            Pick-up
                        </label>
                        <input
                            type="date"
                            id="pickup-date"
                            value={pickupDate}
                            min={today}
                            onChange={(e) => {
                                setPickupDate(e.target.value);
                                if (returnDate && e.target.value > returnDate) {
                                    setReturnDate('');
                                }
                            }}
                            className="w-full text-xs sm:text-sm font-semibold text-slate-900 bg-transparent outline-none cursor-pointer mt-0.5"
                            required
                        />
                    </div>

                    <div className="hidden md:block h-7 w-px bg-slate-200 shrink-0"></div>
                    <div className="md:hidden h-px w-full bg-slate-100"></div>

                    {/* Return Date */}
                    <div className="flex flex-col flex-1 items-start px-4 md:px-5 py-2 rounded-xl md:rounded-full hover:bg-slate-50 transition-colors">
                        <label
                            htmlFor="return-date"
                            className="text-[10px] font-bold text-slate-400 uppercase tracking-wider"
                        >
                            Return
                        </label>
                        <input
                            type="date"
                            id="return-date"
                            value={returnDate}
                            min={pickupDate || today}
                            onChange={(e) => setReturnDate(e.target.value)}
                            className="w-full text-xs sm:text-sm font-semibold text-slate-900 bg-transparent outline-none cursor-pointer mt-0.5"
                            required
                        />
                    </div>

                    {/* Search Button */}
                    <button
                        type="submit"
                        className="flex items-center justify-center gap-2 px-5 sm:px-6 py-3 bg-primary hover:bg-primary-dull transition-colors text-white rounded-xl md:rounded-full cursor-pointer w-full md:w-auto text-xs sm:text-sm font-semibold shrink-0 mt-1 md:mt-0 md:ml-1 shadow-sm"
                    >
                        <img src={assets.search_icon} alt="" className="brightness-200 w-3.5 h-3.5" />
                        <span>Search</span>
                    </button>
                </form>

                {/* Quick selection of popular cities */}
                {cityList.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                        <span className="text-xs font-semibold text-slate-600">Popular:</span>
                        {cityList.slice(0, 4).map((city) => (
                            <button
                                key={city}
                                type="button"
                                onClick={() => setPickupLocation(city)}
                                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                                    pickupLocation === city
                                        ? 'bg-slate-900 text-white border-slate-900'
                                        : 'bg-white/85 hover:bg-white text-slate-700 border-slate-200/80 shadow-xs'
                                }`}
                            >
                                {city}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom bar with key benefits */}
            <div className="relative z-10 w-full max-w-4xl mx-auto lg:mx-0 mt-10 lg:mt-0">
                <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 px-5 py-3 rounded-2xl bg-white/85 backdrop-blur-md border border-slate-200/70 shadow-sm text-xs font-semibold text-slate-700">
                    <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-emerald-500"></span>
                        <span>Free Cancellation up to 24h</span>
                    </div>
                    <span className="hidden sm:inline text-slate-300">|</span>
                    <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary"></span>
                        <span>Full Insurance Included</span>
                    </div>
                    <span className="hidden sm:inline text-slate-300">|</span>
                    <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-slate-800"></span>
                        <span>24/7 Roadside Support</span>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Hero;