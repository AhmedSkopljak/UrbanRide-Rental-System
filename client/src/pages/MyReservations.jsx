import React, { useEffect, useMemo, useState } from 'react';
import { assets } from "../assets/assets.js";
import Title from "../components/Title.jsx";
import FilterTabs from "../components/FilterTabs.jsx";
import Pagination from "../components/Pagination.jsx";
import { useAppContext } from "../context/AppContext.jsx";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const STATUS_ENUM_MAP = {
    0: 'Pending',
    1: 'Confirmed',
    2: 'Cancelled',
    3: 'Completed',
    4: 'NoShow',
};

const normalizeStatus = (status) => {
    if (status === null || status === undefined) return 'Pending';
    if (typeof status === 'number') return STATUS_ENUM_MAP[status] || 'Pending';
    const str = String(status).trim();
    if (/^\d+$/.test(str)) return STATUS_ENUM_MAP[Number(str)] || 'Pending';
    return str || 'Pending';
};

const formatStatusLabel = (statusText) => {
    if (statusText.toLowerCase() === 'noshow') return 'No Show';
    return statusText;
};

const isWithin24HoursOfPickup = (pickupDateStr) => {
    if (!pickupDateStr) return true;
    const pickupTime = new Date(pickupDateStr).getTime();
    if (Number.isNaN(pickupTime)) return true;

    const hoursRemaining = (pickupTime - Date.now()) / (1000 * 60 * 60);
    return hoursRemaining <= 24;
};

const BASE_FILTER_TABS = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
];

const ITEMS_PER_PAGE = 6;

function MyReservations() {
    const { axios, currency, token, setShowLogin } = useAppContext();
    const navigate = useNavigate();

    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    const fetchMyReservations = async () => {
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const { data } = await axios.get('/api/Reservation/my-reservations');

            if (data.success || data.Success || Array.isArray(data) || data.reservations || data.Reservations) {
                const list =
                    data.reservations ||
                    data.Reservations ||
                    (Array.isArray(data) ? data : []);
                setReservations(list);
            } else {
                toast.error(data.message || data.Message || "Failed to load reservations.");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || "Error loading reservations.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyReservations();
    }, [token]);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeFilter]);

    const filterTabs = useMemo(() => {
        return BASE_FILTER_TABS.map((tab) => {
            const count = reservations.filter((r) => {
                const st = normalizeStatus(r.status).toLowerCase();
                if (tab.key === 'active') return st === 'pending' || st === 'confirmed';
                if (tab.key === 'completed') return st === 'completed';
                if (tab.key === 'cancelled') return st === 'cancelled' || st === 'noshow';
                return true;
            }).length;

            return { ...tab, count };
        });
    }, [reservations]);

    const filteredReservations = useMemo(() => {
        return reservations.filter((res) => {
            const st = normalizeStatus(res.status).toLowerCase();
            if (activeFilter === 'active') return st === 'pending' || st === 'confirmed';
            if (activeFilter === 'completed') return st === 'completed';
            if (activeFilter === 'cancelled') return st === 'cancelled' || st === 'noshow';
            return true;
        });
    }, [reservations, activeFilter]);

    const paginatedReservations = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredReservations.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredReservations, currentPage]);

    const handleCancelReservation = async (reservationId) => {
        const confirmed = window.confirm("Are you sure you want to cancel this reservation?");
        if (!confirmed || cancellingId) return;

        try {
            setCancellingId(reservationId);
            const { data } = await axios.patch(`/api/Reservation/cancel/${reservationId}`);

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || "Reservation cancelled.");
                await fetchMyReservations();
            } else {
                toast.error(data.message || data.Message || "Unable to cancel reservation.");
            }
        } catch (error) {
            console.error(error);
            toast.error(
                error.response?.data?.message ||
                error.response?.data?.Message ||
                "Error cancelling reservation."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const getStatusStyle = (status) => {
        const normalized = normalizeStatus(status).toLowerCase();
        switch (normalized) {
            case 'confirmed':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200/70';
            case 'pending':
                return 'bg-amber-50 text-amber-700 border-amber-200/70';
            case 'completed':
                return 'bg-indigo-50 text-indigo-700 border-indigo-200/70';
            case 'noshow':
                return 'bg-slate-100 text-slate-600 border-slate-200';
            case 'cancelled':
            default:
                return 'bg-rose-50 text-rose-700 border-rose-200/70';
        }
    };

    return (
        <div className="px-4 sm:px-6 md:px-16 lg:px-24 xl:px-32 py-12 md:py-16 max-w-6xl mx-auto text-sm min-h-[75vh]">
            <Title
                title={"My Reservations"}
                subTitle={"Track your upcoming trips, booking status, and rental history."}
                align={"left"}
            />

            {!token ? (
                <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 sm:p-8 bg-white border border-slate-200/80 rounded-2xl">
                    <div className="flex items-start gap-4">
                        <div className="size-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 text-slate-600">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-base font-semibold text-slate-900">
                                Sign in to view your bookings
                            </h3>
                            <p className="text-sm text-slate-500 mt-1 max-w-md">
                                Access your active rentals, pickup details, and past reservations from one place.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowLogin(true)}
                        className="w-full sm:w-auto px-6 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer shrink-0"
                    >
                        Log In
                    </button>
                </div>
            ) : loading ? (
                <div className="mt-16 text-center text-slate-400 text-sm">
                    Loading your reservations...
                </div>
            ) : reservations.length === 0 ? (
                <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 sm:p-8 bg-white border border-slate-200/80 rounded-2xl">
                    <div>
                        <h3 className="text-base font-semibold text-slate-900">
                            No reservations yet
                        </h3>
                        <p className="text-sm text-slate-500 mt-1">
                            Once you book a vehicle, your trip details will appear here.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            navigate('/cars');
                            window.scrollTo(0, 0);
                        }}
                        className="w-full sm:w-auto px-6 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer shrink-0"
                    >
                        Browse Cars
                    </button>
                </div>
            ) : (
                <>
                    <FilterTabs
                        tabs={filterTabs}
                        activeTab={activeFilter}
                        onTabChange={setActiveFilter}
                        className="mt-8"
                    />

                    {filteredReservations.length === 0 ? (
                        <div className="mt-6 py-12 px-6 bg-slate-50/60 border border-slate-200/70 rounded-xl text-center">
                            <p className="text-sm text-slate-500">
                                No reservations in this category.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-3 mt-5">
                                {paginatedReservations.map((reservation, index) => {
                                    const resId = reservation.id ?? reservation._id;
                                    const car = reservation.car || null;
                                    const isArchivedCar = !car || Boolean(car.isDeleted);

                                    const carTitle = car
                                        ? `${car.brand} ${car.model}`
                                        : (reservation.carNameSnapshot || 'Archived Vehicle');

                                    const carSubtitle = car
                                        ? `${car.year} · ${car.category}`
                                        : 'No longer in active fleet';

                                    const carImage =
                                        car?.image ||
                                        car?.imageUrl ||
                                        reservation.carImageSnapshot ||
                                        assets.car_image1;

                                    const pickupLocation = car?.location || 'UrbanRide Branch';
                                    const totalPrice = Number(reservation.totalPrice ?? reservation.price ?? 0).toFixed(2);
                                    const statusText = normalizeStatus(reservation.status);

                                    const isActiveStatus = ['pending', 'confirmed'].includes(statusText.toLowerCase());
                                    const lockedBy24hPolicy = isActiveStatus && isWithin24HoursOfPickup(reservation.pickupDate);
                                    const canCancel = isActiveStatus && !lockedBy24hPolicy;

                                    return (
                                        <div
                                            key={resId ?? index}
                                            className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-white border border-slate-200/80 rounded-xl hover:border-slate-300 transition-colors"
                                        >
                                            {/* Compact thumbnail */}
                                            <div
                                                onClick={() => !isArchivedCar && car?.id && navigate(`/car-details/${car.id}`)}
                                                className={`w-full sm:w-36 h-36 sm:h-24 rounded-lg overflow-hidden bg-slate-100 shrink-0 ${
                                                    !isArchivedCar && car?.id ? 'cursor-pointer' : ''
                                                }`}
                                            >
                                                <img
                                                    src={carImage}
                                                    alt={carTitle}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className={`w-full h-full object-cover ${
                                                        isArchivedCar ? 'opacity-75 grayscale-[25%]' : ''
                                                    }`}
                                                />
                                            </div>

                                            {/* Main details */}
                                            <div className="flex-1 min-w-0 space-y-1.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h2
                                                        onClick={() => !isArchivedCar && car?.id && navigate(`/car-details/${car.id}`)}
                                                        className={`text-base font-semibold text-slate-900 tracking-tight ${
                                                            !isArchivedCar && car?.id ? 'cursor-pointer hover:text-primary transition-colors' : ''
                                                        }`}
                                                    >
                                                        {carTitle}
                                                    </h2>
                                                    <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded border ${getStatusStyle(statusText)}`}>
                                                        {formatStatusLabel(statusText)}
                                                    </span>
                                                    {isArchivedCar && (
                                                        <span className="text-[11px] text-slate-400">
                                                            (Archived)
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="text-xs text-slate-500">
                                                    {carSubtitle}
                                                    {resId ? (
                                                        <>
                                                            <span className="text-slate-300 mx-1.5">·</span>
                                                            #{resId}
                                                        </>
                                                    ) : null}
                                                </p>

                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 pt-1">
                                                    <span>
                                                        {reservation.pickupDate?.split('T')[0]} → {reservation.returnDate?.split('T')[0]}
                                                    </span>
                                                    <span className="text-slate-300 hidden sm:inline">·</span>
                                                    <span className="text-slate-500">{pickupLocation}</span>
                                                </div>
                                            </div>

                                            {/* Price & Action */}
                                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                                                <div className="sm:text-right">
                                                    <p className="text-lg font-bold text-slate-900 tracking-tight">
                                                        {currency}{totalPrice}
                                                    </p>
                                                    {reservation.createdAt && (
                                                        <p className="text-[11px] text-slate-400">
                                                            Booked {reservation.createdAt.split('T')[0]}
                                                        </p>
                                                    )}
                                                </div>

                                                {canCancel && (
                                                    <button
                                                        type="button"
                                                        disabled={cancellingId === resId}
                                                        onClick={() => handleCancelReservation(resId)}
                                                        className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                                                    >
                                                        {cancellingId === resId ? "Cancelling..." : "Cancel"}
                                                    </button>
                                                )}

                                                {lockedBy24hPolicy && (
                                                    <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200/70 px-2 py-1 rounded-md">
                                                        Locked (&lt;24h)
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <Pagination
                                currentPage={currentPage}
                                totalItems={filteredReservations.length}
                                itemsPerPage={ITEMS_PER_PAGE}
                                onPageChange={setCurrentPage}
                            />
                        </>
                    )}
                </>
            )}
        </div>
    );
}

export default MyReservations;