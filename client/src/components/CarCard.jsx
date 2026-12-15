import React from 'react';
import { assets } from "../assets/assets.js";
import { useNavigate } from "react-router-dom";
import { getCarPricing } from "../utils/pricing.js";

function CarCard({ car }) {
    const currency = import.meta.env.VITE_CURRENCY;
    const navigate = useNavigate();

    const carId = car.id ?? car._id;
    const available = car.isAvailable ?? car.isAvaliable ?? true;
    const seats = car.seatingCapacity ?? car.seating_capacity;
    const fuel = car.fuelType ?? car.fuel_type;

    const averageRating = Number(car.averageRating ?? car.AverageRating ?? 0);
    const totalReviews = Number(car.totalReviews ?? car.TotalReviews ?? 0);

    const { basePrice, discountPercentage, hasCarDiscount, effectiveDailyPrice } = getCarPricing(car);

    return (
        <div
            onClick={() => {
                navigate(`/car-details/${carId}`);
                window.scrollTo(0, 0);
            }}
            className="group bg-white rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between border border-gray-100/60"
        >
            <div className="relative h-52 overflow-hidden bg-slate-50">
                <img
                    src={car.image || car.imageUrl}
                    alt={`${car.brand} ${car.model}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {available && (
                    <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md text-white text-[10px] font-bold tracking-wider uppercase pl-2 pr-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm border border-white/10">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        Available
                    </div>
                )}

                {/* Discount badge is displayed ONLY when discountPercentage > 0 */}
                {hasCarDiscount && (
                    <div className="absolute top-4 right-4 bg-rose-600 text-white text-[11px] font-extrabold tracking-wide uppercase px-2.5 py-1 rounded-full shadow-md">
                        -{discountPercentage}% OFF
                    </div>
                )}

                {/* Price display in the corner of the image */}
                <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-md text-gray-900 px-3.5 py-1.5 rounded-2xl flex items-baseline gap-1.5 shadow-md border border-white/20">
                    {hasCarDiscount && (
                        <span className="text-xs font-semibold text-slate-400 line-through">
                            {currency}{basePrice}
                        </span>
                    )}
                    <span className="font-extrabold text-base text-primary">
                        {currency}{hasCarDiscount ? effectiveDailyPrice.toFixed(0) : basePrice}
                    </span>
                    <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">/ day</span>
                </div>
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                <div className="mb-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="text-[11px] font-bold text-primary uppercase tracking-wider">
                            {car.category}
                        </p>

                        {totalReviews > 0 && (
                            <div className="flex items-center gap-1 text-xs">
                                <svg
                                    className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0"
                                    viewBox="0 0 20 20"
                                >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                <span className="font-bold text-slate-800">{averageRating.toFixed(1)}</span>
                                <span className="text-slate-400 font-medium">({totalReviews})</span>
                            </div>
                        )}
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-primary transition-colors duration-200">
                        {car.brand} <span className="font-medium text-gray-500">{car.model}</span>
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 font-semibold">{car.year} Model</p>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-1">
                    <div className="flex items-center gap-2 bg-gray-50/80 px-3 py-2.5 rounded-2xl border border-gray-100 hover:bg-gray-100/50 transition-colors duration-150">
                        <img src={assets.users_icon} alt="Seats" className="h-4 w-4 opacity-80 shrink-0" />
                        <span className="text-xs font-semibold text-gray-700 truncate">{seats} Seats</span>
                    </div>

                    <div className="flex items-center gap-2 bg-gray-50/80 px-3 py-2.5 rounded-2xl border border-gray-100 hover:bg-gray-100/50 transition-colors duration-150">
                        <img src={assets.fuel_icon} alt="Fuel" className="h-4 w-4 opacity-80 shrink-0" />
                        <span className="text-xs font-semibold text-gray-700 truncate">{fuel}</span>
                    </div>

                    <div className="flex items-center gap-2 bg-gray-50/80 px-3 py-2.5 rounded-2xl border border-gray-100 hover:bg-gray-100/50 transition-colors duration-150">
                        <img src={assets.car_icon} alt="Transmission" className="h-4 w-4 opacity-80 shrink-0" />
                        <span className="text-xs font-semibold text-gray-700 truncate">{car.transmission}</span>
                    </div>

                    <div className="flex items-center gap-2 bg-gray-50/80 px-3 py-2.5 rounded-2xl border border-gray-100 hover:bg-gray-100/50 transition-colors duration-150">
                        <img src={assets.location_icon} alt="Location" className="h-4 w-4 opacity-80 shrink-0" />
                        <span className="text-xs font-semibold text-gray-700 truncate">{car.location}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CarCard;