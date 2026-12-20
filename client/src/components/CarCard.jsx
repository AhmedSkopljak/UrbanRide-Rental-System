import React from 'react';
import { useNavigate } from "react-router-dom";
import { getCarPricing } from "../utils/pricing.js";

const optimizeImage = (url, width = 600) => {
    if (!url || !url.includes('ik.imagekit.io')) return url;
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}tr=w-${width},q-75,f-auto`;
};

function CarCard({ car }) {
    const currency = import.meta.env.VITE_CURRENCY;
    const navigate = useNavigate();

    const carId = car.id ?? car._id;
    const available = car.isAvailable ?? car.isAvaliable ?? true;
    const seats = car.seatingCapacity ?? car.seating_capacity;
    const fuel = car.fuelType ?? car.fuel_type;
    const carImage = car.image || car.imageUrl;

    const averageRating = Number(car.averageRating ?? car.AverageRating ?? 0);
    const totalReviews = Number(car.totalReviews ?? car.TotalReviews ?? 0);

    const { basePrice, discountPercentage, hasCarDiscount, effectiveDailyPrice } = getCarPricing(car);

    return (
        <div
            onClick={() => {
                navigate(`/car-details/${carId}`);
                window.scrollTo(0, 0);
            }}
            className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-primary/40 transition-colors duration-200 cursor-pointer flex flex-col"
        >
            {/* Clean image container */}
            <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                    src={optimizeImage(carImage, 600)}
                    alt={`${car.brand} ${car.model}`}
                    loading="lazy"
                    decoding="async"
                    width={600}
                    height={375}
                    className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                        !available ? 'opacity-65 grayscale-[30%]' : ''
                    }`}
                />

                {/* Show badge ONLY for exceptions (Unavailable or Discount) */}
                {!available ? (
                    <span className="absolute top-3 left-3 bg-slate-900/85 text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md">
                        Unavailable
                    </span>
                ) : hasCarDiscount ? (
                    <span className="absolute top-3 left-3 bg-rose-600 text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md">
                        -{discountPercentage}%
                    </span>
                ) : null}
            </div>

            {/* Content */}
            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                    {/* Top row: Brand/Model + Rating */}
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-slate-900 tracking-tight truncate group-hover:text-primary transition-colors">
                                {car.brand} {car.model}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {car.year} · {car.category} · {car.location}
                            </p>
                        </div>

                        {totalReviews > 0 && (
                            <div className="flex items-center gap-1 text-xs shrink-0 pt-0.5">
                                <svg className="w-3.5 h-3.5 text-amber-400 fill-amber-400" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                <span className="font-semibold text-slate-900">{averageRating.toFixed(1)}</span>
                                <span className="text-slate-400">({totalReviews})</span>
                            </div>
                        )}
                    </div>

                    {/* Minimal inline specs */}
                    <p className="text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
                        {car.transmission} <span className="text-slate-300 mx-1">·</span> {fuel} <span className="text-slate-300 mx-1">·</span> {seats} seats
                    </p>
                </div>

                {/* Footer: Price & Action */}
                <div className="flex items-end justify-between">
                    <div className="flex items-baseline gap-1.5">
                        {hasCarDiscount && (
                            <span className="text-xs text-slate-400 line-through">
                                {currency}{basePrice.toFixed(2)}
                            </span>
                        )}
                        <span className="text-lg font-bold text-slate-900 tracking-tight">
                            {currency}{effectiveDailyPrice.toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-500">/ day</span>
                    </div>

                    <span className="text-xs font-medium text-slate-500 group-hover:text-primary transition-colors">
                        Details →
                    </span>
                </div>
            </div>
        </div>
    );
}

export default CarCard;