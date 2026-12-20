import React, { useState, useEffect, useMemo } from 'react';
import { assets } from '../../assets/assets.js';

const optimizeImage = (url, width = 1000) => {
    if (!url || !url.includes('ik.imagekit.io')) return url;
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}tr=w-${width},q-80,f-auto`;
};

function CarInfoSection({ car }) {
    const seats = car.seatingCapacity ?? car.seating_capacity;
    const fuel = car.fuelType || car.fuel_type;
    const isAvailable = car.isAvailable ?? car.isAvaliable ?? true;
    const features = Array.isArray(car.features) ? car.features : [];

    // Combine cover image + gallery images without duplicates
    const images = useMemo(() => {
        const mainImage = car.image || car.imageUrl;
        const gallery = Array.isArray(car.galleryImages) ? car.galleryImages : [];
        return [...new Set([mainImage, ...gallery].filter(Boolean))];
    }, [car.image, car.imageUrl, car.galleryImages]);

    const [activeIndex, setActiveIndex] = useState(0);

    // Reset active image when switching to a different car
    useEffect(() => {
        setActiveIndex(0);
    }, [car.id, car._id]);

    const hasMultipleImages = images.length > 1;
    const activeImage = images[activeIndex] || images[0];

    const handlePrev = () => {
        setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    const specs = [
        { icon: assets.users_icon, label: 'Capacity', text: `${seats} Seats` },
        { icon: assets.fuel_icon, label: 'Fuel Type', text: fuel },
        { icon: assets.car_icon, label: 'Transmission', text: car.transmission },
        { icon: assets.location_icon, label: 'Location', text: car.location }
    ];

    return (
        <div className="space-y-7">
            {/* Image Gallery */}
            <div className="space-y-3">
                <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 aspect-[16/10] sm:aspect-[16/9]">
                    <img
                        src={optimizeImage(activeImage, 1000)}
                        alt={`${car.brand} ${car.model} - Photo ${activeIndex + 1}`}
                        decoding="async"
                        className="w-full h-full object-cover"
                    />

                    {hasMultipleImages && (
                        <>
                            <button
                                type="button"
                                onClick={handlePrev}
                                aria-label="Previous photo"
                                className="absolute left-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 text-slate-800 flex items-center justify-center cursor-pointer transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={handleNext}
                                aria-label="Next photo"
                                className="absolute right-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 text-slate-800 flex items-center justify-center cursor-pointer transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                </svg>
                            </button>

                            <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-900/75 text-white text-[11px] font-semibold tracking-wide">
                                {activeIndex + 1} / {images.length}
                            </span>
                        </>
                    )}
                </div>

                {/* Thumbnails */}
                {hasMultipleImages && (
                    <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                        {images.map((url, idx) => {
                            const isActive = idx === activeIndex;
                            return (
                                <button
                                    key={`${url}-${idx}`}
                                    type="button"
                                    onClick={() => setActiveIndex(idx)}
                                    aria-label={`View photo ${idx + 1}`}
                                    className={`relative w-20 sm:w-24 aspect-[16/10] rounded-xl overflow-hidden shrink-0 border-2 transition-colors cursor-pointer bg-slate-50 ${
                                        isActive
                                            ? 'border-primary'
                                            : 'border-transparent opacity-70 hover:opacity-100 hover:border-slate-300'
                                    }`}
                                >
                                    <img
                                        src={optimizeImage(url, 200)}
                                        alt={`${car.brand} ${car.model} thumbnail ${idx + 1}`}
                                        loading="lazy"
                                        decoding="async"
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Info & Specs */}
            <div className="space-y-7">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold tracking-wider text-primary uppercase bg-primary/10 px-2.5 py-1 rounded-lg">
                            {car.category}
                        </span>
                        <span
                            className={`text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-lg border ${
                                isAvailable
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                                    : 'bg-rose-50 text-rose-700 border-rose-200/70'
                            }`}
                        >
                            {isAvailable ? 'Available' : 'Currently Unavailable'}
                        </span>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mt-3.5">
                        {car.brand} {car.model}
                    </h1>
                    <p className="text-slate-500 text-sm mt-1.5 font-medium">
                        Year of production: {car.year}
                    </p>
                </div>

                <hr className="border-slate-100" />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {specs.map(({ icon, label, text }) => (
                        <div
                            key={label}
                            className="flex flex-col items-center text-center bg-slate-50/70 border border-slate-200/80 p-4 rounded-xl"
                        >
                            <img src={icon} alt={label} className="h-5 mb-2.5 opacity-75" />
                            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-0.5">
                                {label}
                            </span>
                            <span className="text-sm font-semibold text-slate-800">{text}</span>
                        </div>
                    ))}
                </div>

                <div className="space-y-2.5">
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                        Description
                    </h2>
                    <p className="text-slate-600 leading-relaxed text-[15px]">
                        {car.description}
                    </p>
                </div>

                {features.length > 0 && (
                    <div className="space-y-3.5">
                        <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                            Features & Amenities
                        </h2>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {features.map((item) => (
                                <li key={item} className="flex items-center text-slate-700 text-sm">
                                    <div className="flex items-center justify-center size-5 bg-primary/10 rounded-md mr-2.5 shrink-0">
                                        <svg
                                            className="w-3 h-3 text-primary"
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