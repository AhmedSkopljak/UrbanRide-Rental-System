import React from 'react';
import { assets } from '../../assets/assets.js';

function CarInfoSection({ car }) {
    const carImage = car.image || car.imageUrl;
    const seats = car.seatingCapacity ?? car.seating_capacity;
    const fuel = car.fuelType || car.fuel_type;
    const isAvailable = car.isAvailable ?? car.isAvaliable ?? true;
    const features = Array.isArray(car.features) ? car.features : [];

    const specs = [
        { icon: assets.users_icon, label: 'Capacity', text: `${seats} Seats` },
        { icon: assets.fuel_icon, label: 'Fuel Type', text: fuel },
        { icon: assets.car_icon, label: 'Transmission', text: car.transmission },
        { icon: assets.location_icon, label: 'Location', text: car.location }
    ];

    return (
        <div className="space-y-8">
            <div className="overflow-hidden rounded-2xl border border-slate-100 shadow-sm bg-slate-50">
                <img
                    src={carImage}
                    alt={`${car.brand} ${car.model}`}
                    className="w-full h-auto md:max-h-[460px] object-cover hover:scale-[1.02] transition-transform duration-700"
                />
            </div>

            <div className="space-y-8">
                <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase bg-indigo-50/60 border border-indigo-100/40 px-3 py-1 rounded-md">
                            {car.category}
                        </span>
                        <span
                            className={`text-xs font-bold tracking-wider uppercase px-2.5 py-1 rounded-md border ${
                                isAvailable
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                    : 'bg-rose-50 text-rose-700 border-rose-100'
                            }`}
                        >
                            {isAvailable ? 'Available' : 'Currently Unavailable'}
                        </span>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-950 mt-4">
                        {car.brand} {car.model}
                    </h1>
                    <p className="text-slate-400 text-base mt-2 font-medium">
                        Year of production: {car.year}
                    </p>
                </div>

                <hr className="border-slate-100" />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {specs.map(({ icon, label, text }) => (
                        <div
                            key={label}
                            className="flex flex-col items-center text-center bg-slate-50/50 border border-slate-100 p-5 rounded-xl transition-all duration-300 hover:bg-white hover:shadow-md hover:shadow-slate-100/50"
                        >
                            <img src={icon} alt={label} className="h-5 mb-3 opacity-80" />
                            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-0.5">
                                {label}
                            </span>
                            <span className="text-sm font-semibold text-slate-800">{text}</span>
                        </div>
                    ))}
                </div>

                <div className="space-y-3">
                    <h2 className="text-xl font-semibold text-slate-950 tracking-tight">
                        Description
                    </h2>
                    <p className="text-slate-500 leading-relaxed text-[15px]">
                        {car.description}
                    </p>
                </div>

                {features.length > 0 && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold text-slate-950 tracking-tight">
                            Features & Amenities
                        </h2>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {features.map((item) => (
                                <li key={item} className="flex items-center text-slate-500 text-[14px]">
                                    <div className="flex items-center justify-center size-5 bg-indigo-50 rounded-md mr-3 border border-indigo-100/30 shrink-0">
                                        <svg
                                            className="w-3.5 h-3.5 text-indigo-600"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            strokeWidth="3"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <span className="font-medium">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CarInfoSection;