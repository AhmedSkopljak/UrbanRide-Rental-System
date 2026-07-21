import React, { useEffect, useState } from 'react';
import { assets, dummyDashboardData } from "../../assets/assets.js";
import Title from "../../components/admin/Title.jsx";

function Dashboard() {
    const currency = import.meta.env.VITE_CURRENCY;

    const [data, setData] = useState({
        totalCars: 0,
        totalReservations: 0,
        pendingReservations: 0,
        completedReservations: 0,
        recentReservations: [],
        monthlyRevenue: 0
    });

    const dashboardCards = [
        {
            title: "Total Cars",
            value: data.totalCars,
            icon: assets.carIconColored
        },
        {
            title: "Total Reservations",
            value: data.totalReservations,
            icon: assets.listIconColored
        },
        {
            title: "Pending",
            value: data.pendingReservations,
            icon: assets.cautionIconColored
        },
        {
            title: "Confirmed",
            value: data.completedReservations,
            icon: assets.listIconColored
        }
    ];

    useEffect(() => {
        setData(dummyDashboardData);
    }, []);

    return (
        <div className="px-6 py-10 md:px-12 flex-1 max-w-7xl mx-auto text-sm">
            <Title
                title={"Admin Dashboard"}
                subTitle={"Manage your vehicles, track reservations, and view insights"}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 my-8">
                {dashboardCards.map((card, index) => (
                    <div
                        key={index}
                        className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300"
                    >
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                {card.title}
                            </p>
                            <p className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">
                                {card.value}
                            </p>
                        </div>
                        <div className="flex items-center justify-center size-11 rounded-xl bg-slate-50 border border-slate-100/80 shrink-0">
                            <img src={card.icon} className="w-5 h-5 opacity-80" alt={card.title} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex flex-wrap lg:flex-nowrap items-start gap-8 mb-8 w-full">
                <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm w-full lg:max-w-2xl">
                    <div className="border-b border-slate-100 pb-4 mb-4">
                        <h1 className="text-base font-semibold text-slate-900 tracking-tight">Recent Bookings</h1>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">Latest customer bookings and status</p>
                    </div>

                    <div className="divide-y divide-slate-50">
                        {data.recentReservations.map((reservation, index) => (
                            <div key={index} className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3.5">
                                    <div className="hidden sm:flex items-center justify-center size-10 rounded-xl bg-slate-50 border border-slate-100/60 shrink-0">
                                        <img src={assets.listIconColored} className="h-4 h-4 opacity-70" alt="" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-800 tracking-tight">
                                            {reservation.car.brand} {reservation.car.model}
                                        </p>
                                        <p className="text-xs text-slate-400 font-medium mt-0.5">
                                            {reservation.createdAt.split('T')[0]}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-right">
                                    <span className="font-semibold text-slate-900">
                                        {currency}{reservation.price}
                                    </span>
                                    <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md ${
                                        reservation.status === 'confirmed'
                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100/60'
                                            : 'bg-amber-50 text-amber-700 border border-amber-100/60'
                                    }`}>
                                        {reservation.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm w-full lg:w-80 shrink-0">
                    <div className="border-b border-slate-100 pb-4">
                        <h1 className="text-base font-semibold text-slate-900 tracking-tight">Monthly Revenue</h1>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">Revenue for current month</p>
                    </div>
                    <div className="pt-6 pb-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Earned</p>
                        <h2 className="text-3xl font-extrabold text-slate-950 mt-1 tracking-tight">
                            {currency}{data.monthlyRevenue}
                        </h2>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;