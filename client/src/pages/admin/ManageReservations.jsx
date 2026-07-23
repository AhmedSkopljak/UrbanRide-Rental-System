import React, { useEffect, useState } from 'react';
import { dummyMyBookingsData } from "../../assets/assets.js";
import Title from "../../components/admin/Title.jsx";

function ManageReservations() {
    const currency = import.meta.env.VITE_CURRENCY;
    const [reservations, setReservations] = useState([]);

    const fetchReservations = async () => {
        setReservations(dummyMyBookingsData);
    };

    useEffect(() => {
        fetchReservations();
    }, []);

    return (
        <div className="px-6 py-10 md:px-12 flex-1 max-w-6xl mx-auto text-sm">
            <Title
                title={"Manage Reservations"}
                subTitle={"Easily manage all vehicle bookings and schedules from a single dashboard."}
            />

            <div className="mt-8 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/60 border-b border-slate-100 text-slate-400 font-semibold text-xs uppercase tracking-wider">
                        <tr>
                            <th className="p-4 pl-6">Car</th>
                            <th className="p-4 max-md:hidden">Date Range</th>
                            <th className="p-4">Total</th>
                            <th className="p-4 max-md:hidden">Payment</th>
                            <th className="p-4 pr-6 text-right">Status / Actions</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                        {reservations.map((reservation, index) => (
                            <tr key={index} className="hover:bg-slate-50/50 transition-colors duration-150">
                                <td className="p-4 pl-6 flex items-center gap-3.5">
                                    <div className="size-12 rounded-xl overflow-hidden border border-slate-100 shrink-0 bg-slate-50">
                                        <img
                                            src={reservation.car.image}
                                            alt={`${reservation.car.brand} ${reservation.car.model}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-900 tracking-tight">
                                            {reservation.car.brand} {reservation.car.model}
                                        </p>
                                        <p className="text-xs text-slate-400 font-medium mt-0.5 md:hidden">
                                            {reservation.pickupDate.split('T')[0]} to {reservation.returnDate.split('T')[0]}
                                        </p>
                                    </div>
                                </td>

                                <td className="p-4 font-medium text-slate-700 max-md:hidden">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                        <span>{reservation.pickupDate.split('T')[0]}</span>
                                        <span className="text-slate-300">•</span>
                                        <span>{reservation.returnDate.split('T')[0]}</span>
                                    </div>
                                </td>

                                <td className="p-4 font-semibold text-slate-900">
                                    {currency}{reservation.price}
                                </td>

                                <td className="p-4 max-md:hidden">
                                        <span className="px-2.5 py-1 bg-slate-100/70 border border-slate-200/50 rounded-md text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                            Offline
                                        </span>
                                </td>

                                <td className="p-4 pr-6 text-right">
                                    <div className="flex items-center justify-end">
                                        {reservation.status === "pending" ? (
                                            <select
                                                value={reservation.status}
                                                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200 cursor-pointer"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="cancelled">Cancelled</option>
                                                <option value="confirmed">Confirmed</option>
                                            </select>
                                        ) : (
                                            <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md border ${
                                                reservation.status === 'confirmed'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100/60'
                                                    : 'bg-rose-50 text-rose-700 border-rose-100/60'
                                            }`}>
                                                    {reservation.status}
                                                </span>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default ManageReservations;