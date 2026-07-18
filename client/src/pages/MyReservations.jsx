import React, { useEffect, useState } from 'react';
import { assets, dummyMyBookingsData } from "../assets/assets.js";
import Title from "../components/Title.jsx";

function MyReservations() {
    const currency = import.meta.env.VITE_CURRENCY;
    const [reservations, setReservations] = useState([]);

    const fetchMyResevations = async () => {
        setReservations(dummyMyBookingsData);
    }

    useEffect(() => {
        fetchMyResevations();
    }, [])

    return (
        <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-16 max-w-7xl mx-auto text-sm">
            <Title
                title={"My reservations"}
                subTitle={"Your upcoming trips and vehicle details."}
                align={"left"}
            />

            <div className="space-y-6 mt-12">
                {reservations.map((reservation, index) => (
                    <div
                        key={reservation._id}
                        className="grid grid-cols-1 md:grid-cols-4 gap-6 lg:gap-8 p-6 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 items-start"
                    >
                        <div className="md:col-span-1">
                            <div className="rounded-xl overflow-hidden border border-slate-50 shadow-sm">
                                <img
                                    src={reservation.car.image}
                                    alt={`${reservation.car.brand} ${reservation.car.model}`}
                                    className="w-full h-auto aspect-[16/10] object-cover hover:scale-[1.03] transition-transform duration-500"
                                />
                            </div>
                            <h2 className="text-base font-semibold text-slate-950 mt-4 tracking-tight">
                                {reservation.car.brand} {reservation.car.model}
                            </h2>
                            <p className="text-xs text-slate-400 font-medium mt-1">
                                {reservation.car.year} • {reservation.car.category}
                            </p>
                        </div>

                        <div className="md:col-span-2 space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="px-2.5 py-1 bg-slate-50 border border-slate-100/80 rounded-md text-xs font-semibold text-slate-600">
                                    Booking #{index + 1}
                                </span>
                                <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md ${
                                    reservation.status === 'confirmed'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100/40'
                                        : 'bg-rose-50 text-rose-700 border border-rose-100/40'
                                }`}>
                                    {reservation.status}
                                </span>
                            </div>

                            <div className="space-y-3 pt-2">
                                <div className="flex items-start gap-3">
                                    <div className="flex items-center justify-center size-7 bg-slate-50 rounded-lg border border-slate-100/50 shrink-0 mt-0.5">
                                        <img src={assets.calendar_icon_colored} alt="" className="w-3.5 h-3.5 opacity-80" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Rental Period</p>
                                        <p className="font-semibold text-slate-700 mt-0.5">
                                            {reservation.pickupDate.split('T')[0]} <span className="text-slate-400 font-normal mx-1">to</span> {reservation.returnDate.split('T')[0]}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex items-center justify-center size-7 bg-slate-50 rounded-lg border border-slate-100/50 shrink-0 mt-0.5">
                                        <img src={assets.location_icon_colored} alt="" className="w-3.5 h-3.5 opacity-80" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Pickup Location</p>
                                        <p className="font-semibold text-slate-700 mt-0.5">{reservation.car.location}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="md:col-span-1 md:text-right h-full flex flex-col md:justify-between justify-start gap-4 md:pt-1">
                            <div>
                                <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Total Price</p>
                                <h1 className="text-2xl font-bold text-primary mt-0.5 tracking-tight">
                                    {currency}{reservation.price}
                                </h1>
                            </div>
                            <p className="text-xs text-slate-400 font-medium md:mt-auto">
                                Reserved on {reservation.createdAt.split('T')[0]}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MyReservations;