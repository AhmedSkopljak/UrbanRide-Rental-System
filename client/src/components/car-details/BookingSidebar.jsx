import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext.jsx';
import { calculateRentalQuote, getCarPricing } from '../../utils/pricing.js';
import BookingTermsModal from './BookingTermsModal.jsx';
import { toast } from 'react-hot-toast';

const WEEK_DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const toDateStr = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const formatDisplayDate = (dateStr) => {
    if (!dateStr) return 'Select date';
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

function BookingSidebar({ car, carId }) {
    const navigate = useNavigate();
    const { axios, currency, token, user, setShowLogin } = useAppContext();

    const todayDate = useMemo(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }, []);
    const todayStr = toDateStr(todayDate);

    const [pickupDate, setPickupDate] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [bookedRanges, setBookedRanges] = useState([]);
    const [loadingDates, setLoadingDates] = useState(true);
    const [isBooking, setIsBooking] = useState(false);
    const [showTermsModal, setShowTermsModal] = useState(false);
    const [viewMonth, setViewMonth] = useState(() => new Date(todayDate.getFullYear(), todayDate.getMonth(), 1));

    const fetchBookedDates = async () => {
        try {
            setLoadingDates(true);
            const { data } = await axios.get(`/api/Reservation/booked-dates/${carId}`);
            const list = data.bookedDates || data.BookedDates || (Array.isArray(data) ? data : []);
            setBookedRanges(list);
        } catch (error) {
            console.error('Failed to fetch booked dates:', error);
            setBookedRanges([]);
        } finally {
            setLoadingDates(false);
        }
    };

    useEffect(() => {
        if (carId) {
            fetchBookedDates();
        }
    }, [carId]);

    const driverEligibility = useMemo(() => {
        if (!token || !user) return { ready: true, reason: '', isPending: false };

        const missing = [];
        if (!user.phoneNumber) missing.push('phone number');
        if (!user.dateOfBirth) missing.push('date of birth');
        if (!user.driverLicenseNumber) missing.push('driver license number');
        if (!user.licenseExpiryDate) missing.push('license expiry date');
        if (!user.driverLicenseImageUrl) missing.push('license photo');

        if (missing.length > 0) {
            return {
                ready: false,
                isPending: false,
                reason: `Missing required driver info: ${missing.join(', ')}.`
            };
        }

        const vStatus = user.verificationStatus;
        const isVerified = vStatus === 2 || vStatus === '2' || String(vStatus).toLowerCase() === 'verified';

        if (!isVerified) {
            const isPending = vStatus === 1 || vStatus === '1' || String(vStatus).toLowerCase() === 'pending';
            const isRejected = vStatus === 3 || vStatus === '3' || String(vStatus).toLowerCase() === 'rejected';

            return {
                ready: false,
                isPending,
                reason: isPending
                    ? 'Your driver profile is currently pending admin approval. You can book once verified.'
                    : isRejected
                        ? 'Your driver license verification was rejected. Please check the admin note on your profile and re-upload.'
                        : 'Your driver profile is not verified yet. Please submit your license photo on your profile.'
            };
        }

        const expiryStr = String(user.licenseExpiryDate).split('T')[0];
        const checkAgainst = returnDate || todayStr;
        if (expiryStr < checkAgainst) {
            return {
                ready: false,
                isPending: false,
                reason: 'Your driver license expires before the selected return date.'
            };
        }

        if (pickupDate && user.dateOfBirth) {
            const [by, bm, bd] = String(user.dateOfBirth).split('T')[0].split('-').map(Number);
            const [py, pm, pd] = pickupDate.split('-').map(Number);
            const minPickup = new Date(by + 21, bm - 1, bd);
            const selectedPickup = new Date(py, pm - 1, pd);
            if (selectedPickup < minPickup) {
                return {
                    ready: false,
                    isPending: false,
                    reason: 'Drivers must be at least 21 years old at the time of pickup.'
                };
            }
        }

        return { ready: true, reason: '', isPending: false };
    }, [token, user, pickupDate, returnDate, todayStr]);

    const isDateBooked = (dateStr) => {
        return bookedRanges.some((range) => {
            const start = (range.pickupDate || range.PickupDate || '').split('T')[0];
            const end = (range.returnDate || range.ReturnDate || '').split('T')[0];
            return start && end && dateStr >= start && dateStr <= end;
        });
    };

    const rangeContainsBookedDates = (startStr, endStr) => {
        return bookedRanges.some((range) => {
            const bStart = (range.pickupDate || range.PickupDate || '').split('T')[0];
            const bEnd = (range.returnDate || range.ReturnDate || '').split('T')[0];
            return bStart && bEnd && startStr <= bEnd && endStr >= bStart;
        });
    };

    const handleDayClick = (dateStr) => {
        if (dateStr < todayStr || isDateBooked(dateStr)) return;

        if (!pickupDate || (pickupDate && returnDate) || dateStr <= pickupDate) {
            setPickupDate(dateStr);
            setReturnDate('');
            return;
        }

        if (rangeContainsBookedDates(pickupDate, dateStr)) {
            toast.error('Selected range overlaps with an existing reservation. Please choose uninterrupted dates.');
            setPickupDate(dateStr);
            setReturnDate('');
            return;
        }

        setReturnDate(dateStr);
    };

    const calendarDays = useMemo(() => {
        const year = viewMonth.getFullYear();
        const month = viewMonth.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

        const cells = Array(startOffset).fill(null);
        for (let day = 1; day <= daysInMonth; day++) {
            cells.push({ day, dateStr: toDateStr(new Date(year, month, day)) });
        }
        return cells;
    }, [viewMonth]);

    const canGoPrevMonth =
        viewMonth.getFullYear() > todayDate.getFullYear() ||
        (viewMonth.getFullYear() === todayDate.getFullYear() && viewMonth.getMonth() > todayDate.getMonth());

    const changeMonth = (offset) => {
        setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
    };

    const carPricing = useMemo(() => getCarPricing(car), [car]);

    const rentalSummary = useMemo(() => {
        if (!car || !pickupDate || !returnDate) return null;

        const [py, pm, pd] = pickupDate.split('-').map(Number);
        const [ry, rm, rd] = returnDate.split('-').map(Number);
        const start = new Date(py, pm - 1, pd);
        const end = new Date(ry, rm - 1, rd);
        const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));

        if (diffDays <= 0) return null;

        return calculateRentalQuote(car, diffDays);
    }, [car, pickupDate, returnDate]);

    // 1. Clicking "Book This Car" only validates requirements and opens the Terms modal
    const handleOpenTermsModal = (e) => {
        e.preventDefault();

        if (!token) {
            toast('Please log in to book this vehicle.', { icon: '🔒' });
            setShowLogin(true);
            return;
        }

        if (!driverEligibility.ready) {
            toast.error(driverEligibility.reason);
            navigate('/profile');
            window.scrollTo(0, 0);
            return;
        }

        if (!pickupDate || !returnDate) {
            toast.error('Please select both pickup and return dates on the calendar.');
            return;
        }

        if (rangeContainsBookedDates(pickupDate, returnDate)) {
            toast.error('Selected dates are no longer available.');
            return;
        }

        setShowTermsModal(true);
    };

    // 2. Submits the reservation to the backend only after accepting the terms in the modal
    const handleConfirmReservation = async () => {
        if (isBooking) return;

        try {
            setIsBooking(true);
            const { data } = await axios.post('/api/Reservation/create', {
                carId: Number(carId),
                pickupDate,
                returnDate
            });

            if (data.success || data.Success) {
                setShowTermsModal(false);
                toast.success(data.message || data.Message || 'Reservation created successfully!');
                navigate('/my-reservations');
                window.scrollTo(0, 0);
            } else {
                toast.error(data.message || data.Message || 'Failed to create reservation.');
            }
        } catch (error) {
            console.error(error);
            toast.error(
                error.response?.data?.message ||
                error.response?.data?.Message ||
                'Selected dates are not available for this vehicle.'
            );
            setShowTermsModal(false);
            await fetchBookedDates();
        } finally {
            setIsBooking(false);
        }
    };

    const isAvailable = car.isAvailable ?? car.isAvaliable ?? true;
    const monthTitle = viewMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    return (
        <>
            <form
                onSubmit={handleOpenTermsModal}
                className="bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-100/80 transition-all duration-300 h-max lg:sticky lg:top-24 rounded-2xl p-6 sm:p-7 space-y-5"
            >
                <div className="flex items-end justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Price</span>
                            {carPricing.hasCarDiscount && (
                                <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                                    -{carPricing.discountPercentage}% OFF
                                </span>
                            )}
                        </div>

                        <div className="flex items-baseline gap-2 mt-1">
                            {carPricing.hasCarDiscount && (
                                <span className="text-base text-slate-400 line-through font-medium">
                                    {currency}{carPricing.basePrice.toFixed(2)}
                                </span>
                            )}
                            <p className="flex items-baseline gap-1 text-3xl text-slate-950 font-semibold">
                                {currency}{carPricing.effectiveDailyPrice.toFixed(2)}
                                <span className="text-sm text-slate-400 font-normal"> / day</span>
                            </p>
                        </div>
                    </div>

                    {(pickupDate || returnDate) && (
                        <button
                            type="button"
                            onClick={() => {
                                setPickupDate('');
                                setReturnDate('');
                            }}
                            className="text-xs font-semibold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                            Clear dates
                        </button>
                    )}
                </div>

                <hr className="border-slate-100" />

                <div className="grid grid-cols-2 gap-2.5">
                    <div className={`p-3 rounded-xl border transition-colors ${pickupDate ? 'border-slate-900 bg-slate-50/70' : 'border-slate-200 bg-white'}`}>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Pickup</span>
                        <span className={`block text-xs font-semibold mt-0.5 ${pickupDate ? 'text-slate-900' : 'text-slate-400'}`}>
                            {formatDisplayDate(pickupDate)}
                        </span>
                    </div>

                    <div className={`p-3 rounded-xl border transition-colors ${returnDate ? 'border-slate-900 bg-slate-50/70' : 'border-slate-200 bg-white'}`}>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Return</span>
                        <span className={`block text-xs font-semibold mt-0.5 ${returnDate ? 'text-slate-900' : 'text-slate-400'}`}>
                            {formatDisplayDate(returnDate)}
                        </span>
                    </div>
                </div>

                <div className="border border-slate-100 rounded-xl p-3.5 bg-slate-50/40">
                    <div className="flex items-center justify-between mb-3">
                        <button
                            type="button"
                            disabled={!canGoPrevMonth}
                            onClick={() => changeMonth(-1)}
                            className="size-7 rounded-lg flex items-center justify-center border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                            title="Previous month"
                        >
                            ‹
                        </button>
                        <span className="text-xs font-bold text-slate-800 tracking-wide">{monthTitle}</span>
                        <button
                            type="button"
                            onClick={() => changeMonth(1)}
                            className="size-7 rounded-lg flex items-center justify-center border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                            title="Next month"
                        >
                            ›
                        </button>
                    </div>

                    <div className="grid grid-cols-7 text-center mb-1.5">
                        {WEEK_DAYS.map((day) => (
                            <span key={day} className="text-[10px] font-bold uppercase text-slate-400">{day}</span>
                        ))}
                    </div>

                    {loadingDates ? (
                        <div className="py-10 text-center text-xs text-slate-400">Checking availability...</div>
                    ) : (
                        <div className="grid grid-cols-7 gap-1">
                            {calendarDays.map((cell, idx) => {
                                if (!cell) return <div key={`empty-${idx}`} className="h-8" />;

                                const { day, dateStr } = cell;
                                const isPast = dateStr < todayStr;
                                const booked = isDateBooked(dateStr);
                                const disabled = isPast || booked || !isAvailable;
                                const isStart = dateStr === pickupDate;
                                const isEnd = dateStr === returnDate;
                                const isInRange = pickupDate && returnDate && dateStr > pickupDate && dateStr < returnDate;

                                let cellClass = 'h-8 w-full rounded-lg text-xs font-semibold transition-all flex items-center justify-center ';

                                if (booked) {
                                    cellClass += 'bg-rose-50 text-rose-400 line-through cursor-not-allowed border border-rose-100/80';
                                } else if (isPast || !isAvailable) {
                                    cellClass += 'text-slate-300 cursor-not-allowed';
                                } else if (isStart || isEnd) {
                                    cellClass += 'bg-slate-950 text-white shadow-xs cursor-pointer';
                                } else if (isInRange) {
                                    cellClass += 'bg-indigo-50 text-indigo-700 cursor-pointer';
                                } else {
                                    cellClass += 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-100 cursor-pointer';
                                }

                                return (
                                    <button
                                        key={dateStr}
                                        type="button"
                                        disabled={disabled}
                                        onClick={() => handleDayClick(dateStr)}
                                        title={booked ? 'Already reserved' : dateStr}
                                        className={cellClass}
                                    >
                                        {day}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-200/60 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1.5">
                            <span className="size-2.5 rounded-xs bg-white border border-slate-300"></span>
                            Available
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="size-2.5 rounded-xs bg-rose-100 border border-rose-200"></span>
                            Reserved
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="size-2.5 rounded-xs bg-slate-950"></span>
                            Selected
                        </span>
                    </div>
                </div>

                {/* Subtle notice about long-term rental volume discounts */}
                <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/60 text-[11px] text-slate-600">
                    <span className="font-semibold text-slate-800">Long-term savings:</span>
                    <span>14+ days <strong>10% off</strong> • 30+ days <strong>20% off</strong></span>
                </div>

                {rentalSummary && (
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2 text-sm">
                        <div className="flex justify-between text-slate-500">
                            <span>
                                {currency}{rentalSummary.effectiveDailyPrice.toFixed(2)} × {rentalSummary.days}{' '}
                                {rentalSummary.days === 1 ? 'day' : 'days'}
                            </span>
                            <span className="font-semibold text-slate-700">
                                {currency}{rentalSummary.afterCarDiscountSubtotal.toFixed(2)}
                            </span>
                        </div>

                        {rentalSummary.durationDiscountPercent > 0 && (
                            <div className="flex justify-between text-emerald-700 text-xs font-semibold">
                                <span>
                                    Extended rental discount ({rentalSummary.days >= 30 ? '30+ days' : '14+ days'}, -{rentalSummary.durationDiscountPercent}%)
                                </span>
                                <span>-{currency}{rentalSummary.durationDiscountAmount.toFixed(2)}</span>
                            </div>
                        )}

                        <div className="border-t border-slate-200/70 pt-2 flex justify-between items-baseline font-bold text-slate-900">
                            <span>Total</span>
                            <div className="text-right">
                                <span>{currency}{rentalSummary.finalTotal.toFixed(2)}</span>
                                {rentalSummary.totalSavings > 0 && (
                                    <span className="block text-[11px] font-semibold text-emerald-600">
                                        You save {currency}{rentalSummary.totalSavings.toFixed(2)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {token && !driverEligibility.ready && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 space-y-2.5">
                        <p className="text-xs font-semibold text-amber-900 leading-relaxed">{driverEligibility.reason}</p>
                        <button
                            type="button"
                            onClick={() => {
                                navigate('/profile');
                                window.scrollTo(0, 0);
                            }}
                            className="w-full py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                            {driverEligibility.isPending ? 'View Verification Status →' : 'Complete Driver Profile →'}
                        </button>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={!isAvailable || isBooking || !pickupDate || !returnDate || (token && !driverEligibility.ready)}
                    className="w-full bg-slate-950 hover:bg-slate-900 active:scale-[0.98] text-white py-3.5 font-bold text-sm tracking-wide rounded-xl shadow-sm hover:shadow-lg hover:shadow-slate-950/10 cursor-pointer transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {!isAvailable
                        ? 'Unavailable'
                        : isBooking
                            ? 'Creating Reservation...'
                            : !pickupDate
                                ? 'Select Pickup Date'
                                : !returnDate
                                    ? 'Select Return Date'
                                    : 'Book This Car'}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 font-medium">
                    <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    No credit card required to reserve
                </div>
            </form>

            {/* Booking terms mini modal */}
            <BookingTermsModal
                isOpen={showTermsModal}
                onClose={() => setShowTermsModal(false)}
                onConfirm={handleConfirmReservation}
                car={car}
                pickupDate={pickupDate}
                returnDate={returnDate}
                rentalSummary={rentalSummary}
                currency={currency}
                isSubmitting={isBooking}
            />
        </>
    );
}

export default BookingSidebar;