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
    Pending: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Cancelled: 'bg-rose-50 text-rose-700 border-rose-200/70',
    Completed: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    NoShow: 'bg-slate-100 text-slate-600 border-slate-200'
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

    const [loading, setLoading] = useState(true);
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
            setLoading(true);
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
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAdmin) {
            fetchDashboardData();
        }
    }, [isAdmin]);

    return (
        <div className="px-4 sm:px-6 md:px-10 py-8 md:py-10 flex-1 max-w-7xl mx-auto text-sm">
            <Title
                title="Admin Dashboard"
                subTitle="Manage your vehicles, track reservations, and view insights"
            />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-7">
                {dashboardCards.map((card) => (
                    <div
                        key={card.title}
                        className="flex items-center justify-between p-5 bg-white rounded-xl border border-slate-200/80"
                    >
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                {card.title}
                            </p>
                            <p className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">
                                {loading ? '—' : card.value}
                            </p>
                        </div>
                        <div className="flex items-center justify-center size-10 rounded-lg bg-slate-50 shrink-0">
                            <img src={card.icon} className="w-5 h-5 opacity-80" alt="" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Bookings + Monthly Revenue */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 p-5 sm:p-6 bg-white border border-slate-200/80 rounded-xl">
                    <div className="border-b border-slate-100 pb-3.5 mb-2">
                        <h2 className="text-base font-semibold text-slate-900 tracking-tight">Recent Bookings</h2>
                        <p className="text-xs text-slate-400 mt-0.5">Latest customer bookings and status</p>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {loading ? (
                            <p className="py-8 text-center text-xs text-slate-400">
                                Loading recent bookings...
                            </p>
                        ) : data.recentReservations.length === 0 ? (
                            <p className="py-8 text-center text-xs text-slate-400">
                                No bookings yet.
                            </p>
                        ) : (
                            data.recentReservations.map((reservation, index) => {
                                const statusLabel = getStatusLabel(reservation.status);

                                return (
                                    <div key={reservation.id || index} className="py-3.5 flex items-center justify-between gap-4">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-900 truncate">
                                                {reservation.car?.brand} {reservation.car?.model}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5 truncate">
                                                {reservation.user?.name ? `${reservation.user.name} · ` : ''}
                                                {reservation.createdAt?.split('T')[0]}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="font-semibold text-slate-900">
                                                {currency}{reservation.price}
                                            </span>
                                            <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded border ${STATUS_STYLES[statusLabel]}`}>
                                                {statusLabel === 'NoShow' ? 'No-Show' : statusLabel}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                <div className="lg:col-span-1 p-5 sm:p-6 bg-white border border-slate-200/80 rounded-xl">
                    <div className="border-b border-slate-100 pb-3.5">
                        <h2 className="text-base font-semibold text-slate-900 tracking-tight">Monthly Revenue</h2>
                        <p className="text-xs text-slate-400 mt-0.5">Revenue for current month</p>
                    </div>
                    <div className="pt-5 pb-1">
                        <p className="text-xs font-medium text-slate-500">Total Earned</p>
                        <p className="text-3xl font-bold text-slate-950 mt-1 tracking-tight">
                            {loading ? '—' : `${currency}${data.monthlyRevenue}`}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;