import React, { useEffect, useState } from 'react';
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

const STATUS_CODE = {
    Pending: 0,
    Confirmed: 1,
    Cancelled: 2,
    Completed: 3,
    NoShow: 4
};

const STATUS_STYLES = {
    Pending: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Cancelled: 'bg-rose-50 text-rose-700 border-rose-200/70',
    Completed: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    NoShow: 'bg-slate-100 text-slate-700 border-slate-300/70'
};

const FILTER_TABS = [
    { key: 'All', label: 'All' },
    { key: 'Pending', label: 'Pending' },
    { key: 'Confirmed', label: 'Confirmed' },
    { key: 'Completed', label: 'Completed' },
    { key: 'Cancelled', label: 'Cancelled' },
    { key: 'NoShow', label: 'No-Show' }
];

const normalizeStatus = (raw) => {
    if (typeof raw === 'number') return STATUS_MAP[raw] || 'Pending';
    if (typeof raw === 'string') {
        const key = Object.keys(STATUS_CODE).find(k => k.toLowerCase() === raw.toLowerCase());
        return key || 'Pending';
    }
    return 'Pending';
};

function ManageReservations() {
    const { currency, axios, isAdmin } = useAppContext();
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');

    const fetchReservations = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/api/Reservation/admin-reservations');
            if (data.success || data.Success) {
                const list = data.bookings || data.Bookings || data.reservations || [];
                setReservations(list);
            } else {
                toast.error(data.message || "Failed to load reservations");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Error loading reservations");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAdmin) {
            fetchReservations();
        }
    }, [isAdmin]);

    const handleStatusChange = async (reservationId, newStatusLabel) => {
        const statusEnumValue = STATUS_CODE[newStatusLabel];
        if (statusEnumValue === undefined) return;

        try {
            const { data } = await axios.patch('/api/Reservation/change-status', {
                reservationId,
                status: statusEnumValue
            });

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || `Status updated to ${newStatusLabel}`);
                await fetchReservations();
            } else {
                toast.error(data.message || data.Message || "Failed to update status");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || "Error updating status");
        }
    };

    const getStatusCount = (tabKey) => {
        if (tabKey === 'All') return reservations.length;
        return reservations.filter(r => normalizeStatus(r.status) === tabKey).length;
    };

    const filteredReservations = reservations.filter(r => {
        if (filter === 'All') return true;
        return normalizeStatus(r.status) === filter;
    });

    return (
        <div className="px-6 py-10 md:px-12 flex-1 max-w-6xl mx-auto text-sm">
            {/* Čist naslov i podnaslov kao na ostalim admin stranicama */}
            <Title
                title={"Manage Reservations"}
                subTitle={"Manage booking approvals, completed rentals, cancellations, and no-shows."}
            />

            {/* Elegantan segmented filter bar u svom redu */}
            <div className="mt-7 flex items-center justify-between gap-4 overflow-x-auto pb-1">
                <div className="inline-flex items-center p-1 bg-slate-100/80 border border-slate-200/60 rounded-xl gap-1">
                    {FILTER_TABS.map((tab) => {
                        const isActive = filter === tab.key;
                        const count = getStatusCount(tab.key);

                        return (
                            <button
                                key={tab.key}
                                onClick={() => setFilter(tab.key)}
                                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                                    isActive
                                        ? 'bg-white text-slate-900 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
                                        isActive
                                            ? 'bg-slate-900 text-white'
                                            : 'bg-slate-200/70 text-slate-600'
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Tabela rezervacija */}
            <div className="mt-5 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/60 border-b border-slate-100 text-slate-400 font-semibold text-xs uppercase tracking-wider">
                        <tr>
                            <th className="p-4 pl-6">Car & Customer</th>
                            <th className="p-4 max-md:hidden">Date Range</th>
                            <th className="p-4">Total</th>
                            <th className="p-4 max-md:hidden">Status</th>
                            <th className="p-4 pr-6 text-right">Action</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="p-10 text-center text-slate-400">
                                    Loading reservations...
                                </td>
                            </tr>
                        ) : filteredReservations.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-10 text-center text-slate-400">
                                    No reservations found in this category.
                                </td>
                            </tr>
                        ) : (
                            filteredReservations.map((reservation) => {
                                const statusLabel = normalizeStatus(reservation.status);
                                const car = reservation.car || {};
                                const customer = reservation.user || {};

                                return (
                                    <tr key={reservation.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                                        <td className="p-4 pl-6 flex items-center gap-3.5">
                                            <div className="size-12 rounded-xl overflow-hidden border border-slate-100 shrink-0 bg-slate-50">
                                                <img
                                                    src={car.image || car.imageUrl}
                                                    alt={`${car.brand} ${car.model}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900 tracking-tight">
                                                    {car.brand} {car.model}
                                                </p>
                                                <p className="text-xs text-slate-500 font-medium mt-0.5">
                                                    {customer.name || customer.email || `User #${reservation.userId}`}
                                                </p>
                                                <p className="text-xs text-slate-400 mt-0.5 md:hidden">
                                                    {reservation.pickupDate?.split('T')[0]} → {reservation.returnDate?.split('T')[0]}
                                                </p>
                                            </div>
                                        </td>

                                        <td className="p-4 font-medium text-slate-700 max-md:hidden">
                                            <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                                <span>{reservation.pickupDate?.split('T')[0]}</span>
                                                <span className="text-slate-300">→</span>
                                                <span>{reservation.returnDate?.split('T')[0]}</span>
                                            </div>
                                        </td>

                                        <td className="p-4 font-semibold text-slate-900">
                                            {currency}{reservation.price}
                                        </td>

                                        <td className="p-4 max-md:hidden">
                                                <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md border ${STATUS_STYLES[statusLabel]}`}>
                                                    {statusLabel === 'NoShow' ? 'No-Show' : statusLabel}
                                                </span>
                                        </td>

                                        <td className="p-4 pr-6 text-right">
                                            <div className="flex items-center justify-end">
                                                {statusLabel === 'Pending' ? (
                                                    <select
                                                        value="Pending"
                                                        onChange={(e) => handleStatusChange(reservation.id, e.target.value)}
                                                        className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:border-slate-400 focus:outline-none cursor-pointer"
                                                    >
                                                        <option value="Pending" disabled>Pending (Choose...)</option>
                                                        <option value="Confirmed">Confirm Booking</option>
                                                        <option value="Cancelled">Cancel Booking</option>
                                                    </select>
                                                ) : statusLabel === 'Confirmed' ? (
                                                    <select
                                                        value="Confirmed"
                                                        onChange={(e) => handleStatusChange(reservation.id, e.target.value)}
                                                        className="px-3 py-1.5 bg-emerald-50/60 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 focus:bg-white focus:border-slate-400 focus:outline-none cursor-pointer"
                                                    >
                                                        <option value="Confirmed" disabled>Confirmed (Update...)</option>
                                                        <option value="Completed">Mark Completed</option>
                                                        <option value="NoShow">Mark No-Show</option>
                                                        <option value="Cancelled">Cancel Booking</option>
                                                    </select>
                                                ) : (
                                                    <span className="text-xs font-medium text-slate-400 max-md:hidden">
                                                            Locked
                                                        </span>
                                                )}

                                                {/* Na mobilnom ekranu prikaži status bedž za zaključane rezervacije */}
                                                {statusLabel !== 'Pending' && statusLabel !== 'Confirmed' && (
                                                    <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md border md:hidden ${STATUS_STYLES[statusLabel]}`}>
                                                            {statusLabel === 'NoShow' ? 'No-Show' : statusLabel}
                                                        </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default ManageReservations;