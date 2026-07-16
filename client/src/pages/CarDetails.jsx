import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import { assets, dummyCarData } from "../assets/assets.js";
import Loader from "../components/Loader.jsx";

function CarDetails() {
    const currency = import.meta.env.VITE_CURRENCY;
    const { id } = useParams();
    const navigate = useNavigate();
    const [car, setCar] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
    }

    useEffect(() => {
        setCar(dummyCarData.find(car => car._id === id));
    }, [id]);

    return car ? (
        <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-12 mt-8 max-w-7xl mx-auto">
            {/* Elegantni povratak s mikro-interakcijom */}
            <button
                onClick={() => navigate(-1)}
                className="group flex items-center gap-2 mb-8 text-slate-500 hover:text-slate-800 transition-colors duration-200 cursor-pointer font-medium text-sm"
            >
                <img
                    src={assets.arrow_icon}
                    alt="arrow"
                    className="rotate-180 opacity-60 transition-transform duration-300 group-hover:-translate-x-1"
                />
                Back to all cars
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-14 items-start">
                {/* LIJEVA STRANA: Detalji o automobilu */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Slika automobila s mekom sjenom */}
                    <div className="overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
                        <img
                            src={car.image}
                            alt={`${car.brand} ${car.model}`}
                            className="w-full h-auto md:max-h-[460px] object-cover hover:scale-[1.02] transition-transform duration-700"
                        />
                    </div>

                    <div className="space-y-8">
                        {/* Naslovna grupa */}
                        <div>
                            <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase bg-indigo-50/60 border border-indigo-100/40 px-3 py-1 rounded-md">
                                {car.category}
                            </span>
                            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-950 mt-4">
                                {car.brand} {car.model}
                            </h1>
                            <p className="text-slate-400 text-base mt-2 font-medium">
                                Year of production: {car.year}
                            </p>
                        </div>

                        <hr className="border-slate-100" />

                        {/* Tehničke specifikacije u karticama */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {[
                                { icon: assets.users_icon, label: "Capacity", text: `${car.seating_capacity} Seats` },
                                { icon: assets.fuel_icon, label: "Fuel Type", text: car.fuel_type },
                                { icon: assets.car_icon, label: "Transmission", text: car.transmission },
                                { icon: assets.location_icon, label: "Location", text: car.location }
                            ].map(({ icon, label, text }) => (
                                <div
                                    key={text}
                                    className="flex flex-col items-center text-center bg-slate-50/50 border border-slate-100 p-5 rounded-xl transition-all duration-300 hover:bg-white hover:shadow-md hover:shadow-slate-100/50"
                                >
                                    <img src={icon} alt={label} className="h-5 mb-3 opacity-80" />
                                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-0.5">{label}</span>
                                    <span className="text-sm font-semibold text-slate-800">{text}</span>
                                </div>
                            ))}
                        </div>

                        {/* Opis */}
                        <div className="space-y-3">
                            <h2 className="text-xl font-semibold text-slate-950 tracking-tight">
                                Description
                            </h2>
                            <p className="text-slate-500 leading-relaxed text-[15px]">
                                {car.description}
                            </p>
                        </div>

                        {/* Značajke (Features) */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-semibold text-slate-950 tracking-tight">
                                Features & Amenities
                            </h2>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {["GPS Navigation", "360° Camera System", "Bluetooth Connectivity", "Heated Leather Seats", "Auto-Dimming Rear View Mirror"].map((item) => (
                                    <li key={item} className="flex items-center text-slate-500 text-[14px]">
                                        {/* Premium kvačica unutar mini kruga */}
                                        <div className="flex items-center justify-center size-5 bg-indigo-50 rounded-md mr-3 border border-indigo-100/30 shrink-0">
                                            <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                        <span className="font-medium">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* DESNA STRANA: Forma za rezervaciju (Sticky) */}
                <form
                    onSubmit={handleSubmit}
                    className="bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-100/80 transition-all duration-300 h-max lg:sticky lg:top-24 rounded-2xl p-7 space-y-6"
                >
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Price</span>
                        <p className="flex items-baseline gap-1 text-3xl text-slate-950 font-semibold mt-1">
                            {currency}{car.pricePerDay}
                            <span className="text-sm text-slate-400 font-medium font-normal"> / per day</span>
                        </p>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Datum preuzimanja */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="pickup-date" className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Pickup Date
                        </label>
                        <input
                            type="date"
                            className="border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none px-3.5 py-2.5 rounded-xl transition-all duration-200 text-slate-700 text-sm font-medium"
                            id="pickup-date"
                            required
                            min={new Date().toISOString().split('T')[0]}
                        />
                    </div>

                    {/* Datum povratka */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="return-date" className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Return Date
                        </label>
                        <input
                            type="date"
                            className="border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none px-3.5 py-2.5 rounded-xl transition-all duration-200 text-slate-700 text-sm font-medium"
                            id="return-date"
                            required
                        />
                    </div>

                    {/* Sophisticated Squircle gumb */}
                    <button
                        className="w-full bg-slate-950 hover:bg-slate-900 active:scale-[0.98] text-white py-3.5 font-bold text-sm tracking-wide rounded-xl shadow-sm hover:shadow-lg hover:shadow-slate-950/10 cursor-pointer transition-all duration-300"
                    >
                        Book This Car
                    </button>

                    {/* Dodatna informacija */}
                    <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 font-medium">
                        <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        No credit card required to reserve
                    </div>
                </form>
            </div>
        </div>
    ) : <Loader />
}

export default CarDetails;