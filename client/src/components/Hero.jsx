import React, { useState } from 'react';
import { assets, cityList } from "../assets/assets.js";

function Hero() {
    const [pickupLocation, setPickupLocation] = useState('');
    const today = new Date().toISOString().split("T")[0];

    return (
        <div
            className="min-h-screen w-full flex flex-col justify-center items-center lg:items-start text-center lg:text-left px-4 sm:px-8 md:px-20 lg:px-32 relative bg-cover bg-center bg-no-repeat transition-all bg-[image:var(--bg-phone)] md:bg-[image:var(--bg-tablet)] lg:bg-[image:var(--bg-desktop)] py-20 lg:py-0"
            style={{
                '--bg-phone': `url(${assets.hero_background_phone})`,
                '--bg-tablet': `url(${assets.hero_background_tablet})`,
                '--bg-desktop': `url(${assets.hero_background_desktop})`,
            }}
        >
            <div className="absolute inset-0 bg-white/5 z-0"></div>

            <div className="mb-8 md:mb-12 lg:mb-16 space-y-3 md:space-y-4 relative z-10 w-full max-w-md md:max-w-xl lg:max-w-2xl mt-auto lg:mt-0">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 leading-tight">
                    Your Premium Ride <span className="text-primary">Awaits</span>
                </h1>
                <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-xl font-medium lg:mx-0 mx-auto">
                    Premium vehicles for your next journey, available at your fingertips.
                </p>
            </div>

            <form action="" className="relative z-10 flex flex-col lg:flex-row items-stretch lg:items-center bg-white shadow-[0px_20px_50px_rgba(0,0,0,0.06)] rounded-3xl lg:rounded-full w-full max-w-md md:max-w-xl lg:max-w-5xl p-2 sm:p-3 gap-2 lg:gap-0 mb-auto lg:mb-0">

                <div className="flex flex-col flex-1 items-start gap-0.5 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 rounded-2xl lg:rounded-full hover:bg-gray-50 transition-colors w-full min-w-0">
                    <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Location
                    </label>
                    <select
                        required
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        className="w-full bg-transparent outline-none text-sm sm:text-base font-medium text-gray-900 cursor-pointer appearance-none py-0.5"
                    >
                        <option value="" disabled hidden>Search destinations</option>
                        {cityList.map((city) => (
                            <option key={city} value={city}>
                                {city}
                            </option>
                        ))}
                    </select>
                    <p className="text-[10px] sm:text-xs text-gray-400 truncate w-full">
                        {pickupLocation ? `Selected: ${pickupLocation}` : "Where are you going?"}
                    </p>
                </div>

                <div className="hidden lg:block h-10 w-px bg-gray-200 shrink-0"></div>

                <div className="flex flex-col flex-1 items-start gap-0.5 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 rounded-2xl lg:rounded-full hover:bg-gray-50 transition-colors w-full">
                    <label htmlFor="pickup-date" className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Pick-up
                    </label>
                    <input
                        type="date"
                        id="pickup-date"
                        min={today}
                        className="w-full text-sm sm:text-base font-medium text-gray-900 bg-transparent outline-none cursor-pointer py-0.5"
                        required
                    />
                </div>

                <div className="hidden lg:block h-10 w-px bg-gray-200 shrink-0"></div>

                <div className="flex flex-col flex-1 items-start gap-0.5 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 rounded-2xl lg:rounded-full hover:bg-gray-50 transition-colors w-full">
                    <label htmlFor="return-date" className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Return
                    </label>
                    <input
                        type="date"
                        id="return-date"
                        min={today}
                        className="w-full text-sm sm:text-base font-medium text-gray-900 bg-transparent outline-none cursor-pointer py-0.5"
                        required
                    />
                </div>

                <button className="flex items-center justify-center gap-2.5 px-6 sm:px-10 py-3.5 sm:py-4 lg:py-5 bg-primary hover:bg-primary-dull transition-all text-white rounded-2xl lg:rounded-full cursor-pointer shadow-md hover:shadow-lg w-full lg:w-auto text-sm sm:text-base font-semibold shrink-0">
                    <img src={assets.search_icon} alt="search" className="brightness-200 w-4 h-4"/>
                    <span>Search</span>
                </button>
            </form>
        </div>
    );
}

export default Hero;