import React, { useEffect, useState } from 'react';
import { assets } from "../../assets/assets.js";
import Title from "../../components/admin/Title.jsx";
import { useAppContext } from "../../context/AppContext.jsx";
import { toast } from "react-hot-toast";

const STATUS_MAP = {
    0: 'Pending',
    1: 'Confirmed',
    2: 'Cancelled',
    3: 'Completed',
    4: 'NoShow'
};

const STATUS_STYLES = {
    Pending: 'bg-amber-50 text-amber-700 border-amber-100/60',
    Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-100/60',
    Cancelled: 'bg-rose-50 text-rose-700 border-rose-100/60',
    Completed: 'bg-indigo-50 text-indigo-700 border-indigo-100/60',
    NoShow: 'bg-slate-100 text-slate-700 border-slate-200/80'
};

const getStatusLabel = (status) => {
    if (typeof status === 'number') return STATUS_MAP[status] || 'Pending';
    if (typeof status === 'string') {
        const key = Object.values(STATUS_MAP).find(v => v.toLowerCase() === status.toLowerCase());
        return key || 'Pending';
    }
    return 'Pending';
};

function Dashboard() {
    const { axios, isAdmin, currency } = useAppContext();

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
            title: "Confirmed & Completed",
            value: data.completedReservations,
            icon: assets.listIconColored
        }
    ];

    const fetchDashboardData = async () => {
        try {
            const { data: response } = await axios.get('/api/Admin/dashboard');

            if (response.success || response.Success) {
                const stats = response.dashboardData || response.data || response.Data || response;
                setData({
                    totalCars: stats.totalCars ?? stats.TotalCars ?? 0,
                    totalReservations: stats.totalReservations ?? stats.TotalReservations ?? 0,
                    pendingReservations: stats.pendingReservations ?? stats.PendingReservations ?? 0,
                    completedReservations: stats.completedReservations ?? stats.CompletedReservations ?? 0,
                    recentReservations: stats.recentReservations ?? stats.RecentReservations ?? [],
                    monthlyRevenue: stats.monthlyRevenue ?? stats.MonthlyRevenue ?? 0
                });
            } else {
                toast.error(response.message || "Failed to load dashboard data");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Error fetching dashboard data");
        }
    };

    useEffect(() => {
        if (isAdmin) {
            fetchDashboardData();
        }
    }, [isAdmin]);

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
                        {data.recentReservations.length === 0 ? (
                            <p className="py-6 text-center text-xs text-slate-400">
                                No bookings yet.
                            </p>
                        ) : (
                            data.recentReservations.map((reservation, index) => {
                                const statusLabel = getStatusLabel(reservation.status);

                                return (
                                    <div key={reservation.id || index} className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3.5">
                                            <div className="hidden sm:flex items-center justify-center size-10 rounded-xl bg-slate-50 border border-slate-100/60 shrink-0">
                                                <img src={assets.listIconColored} className="h-4 w-4 opacity-70" alt="" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-800 tracking-tight">
                                                    {reservation.car?.brand} {reservation.car?.model}
                                                </p>
                                                <p className="text-xs text-slate-400 font-medium mt-0.5">
                                                    {reservation.user?.name ? `${reservation.user.name} • ` : ''}
                                                    {reservation.createdAt?.split('T')[0]}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 text-right">
                                            <span className="font-semibold text-slate-900">
                                                {currency}{reservation.price}
                                            </span>
                                            <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md border ${STATUS_STYLES[statusLabel]}`}>
                                                {statusLabel === 'NoShow' ? 'No-Show' : statusLabel}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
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