import React, { useEffect, useMemo, useState } from 'react';
import Title from "../../components/admin/Title.jsx";
import FilterTabs from "../../components/FilterTabs.jsx";
import Pagination from "../../components/Pagination.jsx";
import { assets } from "../../assets/assets.js";
import { useAppContext } from "../../context/AppContext.jsx";
import { toast } from "react-hot-toast";

const ITEMS_PER_PAGE = 8;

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
    NoShow: 'bg-slate-100 text-slate-600 border-slate-200'
};

const BASE_FILTER_TABS = [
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
    const [updatingId, setUpdatingId] = useState(null);
    const [filter, setFilter] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);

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
        if (statusEnumValue === undefined || updatingId === reservationId) return;

        setUpdatingId(reservationId);
        try {
            const { data } = await axios.patch('/api/Reservation/change-status', {
                reservationId,
                status: statusEnumValue
            });

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || `Status updated to ${newStatusLabel}`);
                setReservations(prev =>
                    prev.map(r => (r.id === reservationId ? { ...r, status: statusEnumValue } : r))
                );
            } else {
                toast.error(data.message || data.Message || "Failed to update status");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || "Error updating status");
        } finally {
            setUpdatingId(null);
        }
    };

    const filterTabs = useMemo(() => {
        const counts = { All: reservations.length };
        for (const r of reservations) {
            const key = normalizeStatus(r.status);
            counts[key] = (counts[key] || 0) + 1;
        }
        return BASE_FILTER_TABS.map(tab => ({
            ...tab,
            count: counts[tab.key] || 0
        }));
    }, [reservations]);

    const filteredReservations = useMemo(() => {
        if (filter === 'All') return reservations;
        return reservations.filter(r => normalizeStatus(r.status) === filter);
    }, [reservations, filter]);

    useEffect(() => {
        setCurrentPage(1);
    }, [filter]);

    useEffect(() => {
        const totalPages = Math.max(1, Math.ceil(filteredReservations.length / ITEMS_PER_PAGE));
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [filteredReservations.length, currentPage]);

    const paginatedReservations = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredReservations.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredReservations, currentPage]);

    return (
        <div className="px-4 sm:px-6 md:px-10 py-8 md:py-10 flex-1 max-w-6xl mx-auto text-sm">
            <Title
                title="Manage Reservations"
                subTitle="Manage booking approvals, completed rentals, cancellations, and no-shows."
            />

            <FilterTabs
                tabs={filterTabs}
                activeTab={filter}
                onTabChange={setFilter}
                className="mt-6"
            />

            <div className="mt-5 bg-white border border-slate-200/80 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/70 border-b border-slate-200/70 text-slate-500 font-semibold text-xs uppercase tracking-wider">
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
                            paginatedReservations.map((reservation) => {
                                const statusLabel = normalizeStatus(reservation.status);
                                const isUpdating = updatingId === reservation.id;
                                const car = reservation.car || null;
                                const isArchivedCar = !car || Boolean(car.isDeleted);
                                const carTitle = car
                                    ? `${car.brand} ${car.model}`
                                    : (reservation.carNameSnapshot || 'Archived Vehicle');
                                const carImage =
                                    car?.image ||
                                    car?.imageUrl ||
                                    reservation.carImageSnapshot ||
                                    assets.car_image1;
                                const customer = reservation.user || {};

                                return (
                                    <tr key={reservation.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-4 pl-6 flex items-center gap-3.5">
                                            <div className="size-12 rounded-lg overflow-hidden border border-slate-200/70 shrink-0 bg-slate-50">
                                                <img
                                                    src={carImage}
                                                    alt={carTitle}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className={`w-full h-full object-cover ${isArchivedCar ? 'opacity-80' : ''}`}
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <p className="font-semibold text-slate-900 truncate">
                                                        {carTitle}
                                                    </p>
                                                    {isArchivedCar && (
                                                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-semibold uppercase tracking-wide">
                                                            Archived
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-500 mt-0.5 truncate">
                                                    {customer.name || customer.email || `User #${reservation.userId}`}
                                                </p>
                                                <p className="text-xs text-slate-400 mt-0.5 md:hidden">
                                                    {reservation.pickupDate?.split('T')[0]} → {reservation.returnDate?.split('T')[0]}
                                                </p>
                                            </div>
                                        </td>

                                        <td className="p-4 max-md:hidden">
                                            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                                                <span>{reservation.pickupDate?.split('T')[0]}</span>
                                                <span className="text-slate-300">→</span>
                                                <span>{reservation.returnDate?.split('T')[0]}</span>
                                            </div>
                                        </td>

                                        <td className="p-4 font-semibold text-slate-900">
                                            {currency}{Number(reservation.price ?? 0).toFixed(2)}
                                        </td>

                                        <td className="p-4 max-md:hidden">
                                            <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded border ${STATUS_STYLES[statusLabel]}`}>
                                                {statusLabel === 'NoShow' ? 'No-Show' : statusLabel}
                                            </span>
                                        </td>

                                        <td className="p-4 pr-6 text-right">
                                            <div className="flex items-center justify-end">
                                                {statusLabel === 'Pending' ? (
                                                    <select
                                                        value="Pending"
                                                        disabled={isUpdating}
                                                        onChange={(e) => handleStatusChange(reservation.id, e.target.value)}
                                                        className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:bg-white focus:border-primary focus:outline-none transition-colors cursor-pointer disabled:opacity-50"
                                                    >
                                                        <option value="Pending" disabled>Pending (Choose...)</option>
                                                        <option value="Confirmed">Confirm Booking</option>
                                                        <option value="Cancelled">Cancel Booking</option>
                                                    </select>
                                                ) : statusLabel === 'Confirmed' ? (
                                                    <select
                                                        value="Confirmed"
                                                        disabled={isUpdating}
                                                        onChange={(e) => handleStatusChange(reservation.id, e.target.value)}
                                                        className="px-3 py-1.5 bg-emerald-50/70 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-800 focus:bg-white focus:border-primary focus:outline-none transition-colors cursor-pointer disabled:opacity-50"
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

                                                {statusLabel !== 'Pending' && statusLabel !== 'Confirmed' && (
                                                    <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded border md:hidden ${STATUS_STYLES[statusLabel]}`}>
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

            {!loading && filteredReservations.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalItems={filteredReservations.length}
                    itemsPerPage={ITEMS_PER_PAGE}
                    onPageChange={setCurrentPage}
                />
            )}
        </div>
    );
}

export default ManageReservations;