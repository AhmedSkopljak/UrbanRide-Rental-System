import React, { useEffect, useMemo, useState } from 'react';
import { assets } from "../assets/assets.js";
import Title from "../components/Title.jsx";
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

const FILTER_TABS = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
];

const ITEMS_PER_PAGE = 5;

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
                return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'pending':
                return 'bg-amber-50 text-amber-700 border-amber-100';
            case 'completed':
                return 'bg-indigo-50 text-indigo-700 border-indigo-100';
            case 'noshow':
                return 'bg-slate-100 text-slate-700 border-slate-200';
            case 'cancelled':
            default:
                return 'bg-rose-50 text-rose-700 border-rose-100';
        }
    };

    return (
        <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-16 max-w-7xl mx-auto text-sm min-h-[75vh]">
            <Title
                title={"My Reservations"}
                subTitle={"Your upcoming trips, booking statuses, and vehicle details."}
                align={"left"}
            />

            {!token ? (
                <div className="mt-12 p-10 bg-slate-50/70 border border-slate-100 rounded-2xl text-center space-y-4">
                    <p className="text-base font-semibold text-slate-800">
                        Please log in to view your reservations
                    </p>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Sign in to your account to track active rentals, check pickup details, or manage upcoming trips.
                    </p>
                    <button
                        onClick={() => setShowLogin(true)}
                        className="px-6 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary-dull transition-colors cursor-pointer"
                    >
                        Log In
                    </button>
                </div>
            ) : loading ? (
                <div className="mt-16 text-center text-slate-400 font-medium">
                    Loading your reservations...
                </div>
            ) : reservations.length === 0 ? (
                <div className="mt-12 p-12 bg-slate-50/70 border border-slate-100 rounded-2xl text-center space-y-4">
                    <p className="text-base font-semibold text-slate-800">
                        You don't have any reservations yet
                    </p>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Explore our available vehicles and book your next ride in just a few clicks.
                    </p>
                    <button
                        onClick={() => {
                            navigate('/cars');
                            window.scrollTo(0, 0);
                        }}
                        className="px-6 py-2.5 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                        Browse Cars
                    </button>
                </div>
            ) : (
                <>
                    <div className="mt-8 flex flex-wrap items-center gap-2">
                        {FILTER_TABS.map((tab) => {
                            const count = reservations.filter((r) => {
                                const st = normalizeStatus(r.status).toLowerCase();
                                if (tab.key === 'active') return st === 'pending' || st === 'confirmed';
                                if (tab.key === 'completed') return st === 'completed';
                                if (tab.key === 'cancelled') return st === 'cancelled' || st === 'noshow';
                                return true;
                            }).length;

                            const isSelected = activeFilter === tab.key;

                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveFilter(tab.key)}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                                        isSelected
                                            ? 'bg-slate-950 text-white shadow-xs'
                                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                                            isSelected
                                                ? 'bg-white/20 text-white'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {filteredReservations.length === 0 ? (
                        <div className="mt-8 p-10 bg-slate-50/70 border border-slate-100 rounded-2xl text-center">
                            <p className="text-sm font-semibold text-slate-700">
                                No reservations in this category
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-6 mt-6">
                                {paginatedReservations.map((reservation, index) => {
                                    const resId = reservation.id ?? reservation._id;
                                    const car = reservation.car || null;
                                    const isArchivedCar = !car || Boolean(car.isDeleted);

                                    const carTitle = car
                                        ? `${car.brand} ${car.model}`
                                        : (reservation.carNameSnapshot || 'Archived Vehicle');

                                    const carSubtitle = car
                                        ? `${car.year} • ${car.category}`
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
                                            className="grid grid-cols-1 md:grid-cols-4 gap-6 lg:gap-8 p-6 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 items-start"
                                        >
                                            <div className="md:col-span-1">
                                                <div
                                                    onClick={() => !isArchivedCar && car?.id && navigate(`/car-details/${car.id}`)}
                                                    className={`rounded-xl overflow-hidden border border-slate-100 shadow-xs bg-slate-50 ${
                                                        !isArchivedCar && car?.id ? 'cursor-pointer' : ''
                                                    }`}
                                                >
                                                    <img
                                                        src={carImage}
                                                        alt={carTitle}
                                                        className={`w-full h-auto aspect-[16/10] object-cover transition-transform duration-500 ${
                                                            !isArchivedCar ? 'hover:scale-[1.03]' : 'opacity-90'
                                                        }`}
                                                    />
                                                </div>

                                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                                    <h2 className="text-base font-semibold text-slate-950 tracking-tight">
                                                        {carTitle}
                                                    </h2>
                                                    {isArchivedCar && (
                                                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-semibold uppercase tracking-wider">
                                                            Archived
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="text-xs text-slate-400 font-medium mt-1">
                                                    {carSubtitle}
                                                </p>
                                            </div>

                                            <div className="md:col-span-2 space-y-4">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-md text-xs font-semibold text-slate-600">
                                                        Booking #{resId ?? index + 1}
                                                    </span>
                                                    <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md border ${getStatusStyle(statusText)}`}>
                                                        {formatStatusLabel(statusText)}
                                                    </span>
                                                </div>

                                                <div className="space-y-3 pt-2">
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex items-center justify-center size-7 bg-slate-50 rounded-lg border border-slate-100 shrink-0 mt-0.5">
                                                            <img src={assets.calendar_icon_colored} alt="" className="w-3.5 h-3.5 opacity-80" />
                                                        </div>
                                                        <div>
                                                            <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Rental Period</p>
                                                            <p className="font-semibold text-slate-700 mt-0.5">
                                                                {reservation.pickupDate?.split('T')[0]}
                                                                <span className="text-slate-400 font-normal mx-1.5">to</span>
                                                                {reservation.returnDate?.split('T')[0]}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-start gap-3">
                                                        <div className="flex items-center justify-center size-7 bg-slate-50 rounded-lg border border-slate-100 shrink-0 mt-0.5">
                                                            <img src={assets.location_icon_colored} alt="" className="w-3.5 h-3.5 opacity-80" />
                                                        </div>
                                                        <div>
                                                            <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Pickup Location</p>
                                                            <p className="font-semibold text-slate-700 mt-0.5">{pickupLocation}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="md:col-span-1 md:text-right h-full flex flex-col md:justify-between justify-start gap-4 md:pt-1">
                                                <div>
                                                    <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Total Price</p>
                                                    <h1 className="text-2xl font-bold text-primary mt-0.5 tracking-tight">
                                                        {currency}{totalPrice}
                                                    </h1>
                                                </div>

                                                <div className="flex flex-col md:items-end gap-2.5 md:mt-auto">
                                                    {canCancel && (
                                                        <button
                                                            type="button"
                                                            disabled={cancellingId === resId}
                                                            onClick={() => handleCancelReservation(resId)}
                                                            className="px-3.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                                                        >
                                                            {cancellingId === resId ? "Cancelling..." : "Cancel Booking"}
                                                        </button>
                                                    )}

                                                    {lockedBy24hPolicy && (
                                                        <span className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-lg">
                                                            Cancellation locked (&lt;24h to pickup)
                                                        </span>
                                                    )}

                                                    {reservation.createdAt && (
                                                        <p className="text-xs text-slate-400 font-medium">
                                                            Reserved on {reservation.createdAt.split('T')[0]}
                                                        </p>
                                                    )}
                                                </div>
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