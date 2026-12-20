import React, { useEffect, useState } from 'react';

const formatDisplayDate = (dateStr) => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

function BookingTermsModal({
                               isOpen,
                               onClose,
                               onConfirm,
                               car,
                               pickupDate,
                               returnDate,
                               rentalSummary,
                               currency = '$',
                               isSubmitting = false
                           }) {
    const [acceptedTerms, setAcceptedTerms] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setAcceptedTerms(false);
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !isSubmitting) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, isSubmitting, onClose]);

    if (!isOpen || !car || !rentalSummary) return null;

    const termsList = [
        {
            title: '24-Hour Cancellation Rule',
            text: 'Free cancellation is allowed up to 24 hours before the scheduled pickup time. Within 24 hours of pickup, the reservation cannot be cancelled.'
        },
        {
            title: 'Pickup Location & Driver Requirements',
            text: `Pickup and return take place at our ${car.location} branch. The primary driver must present a valid physical driver’s license and be at least 21 years old.`
        },
        {
            title: 'Same-to-Same Fuel & Vehicle Care',
            text: 'The vehicle must be returned with the same fuel level recorded at handover. Smoking inside the vehicle is strictly prohibited.'
        },
        {
            title: 'Reservation Approval & Payment',
            text: 'Your booking is submitted as Pending and confirmed upon fleet dispatch review. Payment is settled upon vehicle handover.'
        }
    ];

    return (
        <div
            onClick={() => !isSubmitting && onClose()}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white border border-slate-200/80 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                            Final Review
                        </p>
                        <h3 className="text-base font-bold text-slate-900 tracking-tight">
                            Booking Summary & Terms
                        </h3>
                    </div>
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onClose}
                        className="size-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-40"
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-sm">
                    {/* Vehicle and date summary */}
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
                        <div className="flex items-center gap-3.5">
                            <img
                                src={car.image || car.imageUrl}
                                alt={`${car.brand} ${car.model}`}
                                decoding="async"
                                className="w-16 h-12 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold text-slate-900 truncate">
                                    {car.brand} {car.model}
                                </p>
                                <p className="text-xs text-slate-500">
                                    {car.category} · {car.transmission} · Pickup in{' '}
                                    <span className="font-semibold text-slate-800">{car.location}</span>
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200/70 text-xs">
                            <div className="bg-white rounded-lg p-2.5 border border-slate-200/70">
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                    Pickup Date
                                </span>
                                <span className="font-semibold text-slate-900 mt-0.5 block">
                                    {formatDisplayDate(pickupDate)}
                                </span>
                            </div>

                            <div className="bg-white rounded-lg p-2.5 border border-slate-200/70">
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                    Return Date
                                </span>
                                <span className="font-semibold text-slate-900 mt-0.5 block">
                                    {formatDisplayDate(returnDate)}
                                </span>
                            </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                            <span className="text-slate-500">
                                Duration:{' '}
                                <strong className="text-slate-800">
                                    {rentalSummary.days} {rentalSummary.days === 1 ? 'day' : 'days'}
                                </strong>
                                {rentalSummary.totalSavings > 0 && (
                                    <span className="ml-2 text-emerald-600 font-semibold">
                                        (Saved {currency}{rentalSummary.totalSavings.toFixed(2)})
                                    </span>
                                )}
                            </span>
                            <span className="text-base font-bold text-slate-900">
                                {currency}{rentalSummary.finalTotal.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    {/* Rental terms */}
                    <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Rental Terms & Conditions
                        </p>

                        <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl bg-white">
                            {termsList.map((item) => (
                                <div key={item.title} className="p-3.5 space-y-1">
                                    <p className="text-xs font-semibold text-slate-900 flex items-center gap-2">
                                        <span className="size-1.5 rounded-full bg-primary shrink-0" />
                                        {item.title}
                                    </p>
                                    <p className="text-xs text-slate-500 leading-relaxed pl-3.5">
                                        {item.text}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Agreement checkbox */}
                    <label
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition-colors ${
                            acceptedTerms
                                ? 'border-primary/40 bg-primary/5'
                                : 'border-slate-200/80 bg-slate-50/60 hover:bg-slate-50'
                        }`}
                    >
                        <input
                            type="checkbox"
                            checked={acceptedTerms}
                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                            className="mt-0.5 size-4 rounded border-slate-300 accent-primary cursor-pointer shrink-0"
                        />
                        <span className="text-xs text-slate-700 leading-relaxed">
                            I confirm the pickup/return dates in{' '}
                            <strong className="text-slate-900">{car.location}</strong> and agree to the UrbanRide Rental Terms & Cancellation Policy.
                        </span>
                    </label>
                </div>

                {/* Footer buttons */}
                <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-end gap-2.5 shrink-0">
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
                    >
                        Go Back
                    </button>

                    <button
                        type="button"
                        disabled={!acceptedTerms || isSubmitting}
                        onClick={onConfirm}
                        className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-dull text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Confirming Booking...' : 'Accept & Confirm Booking'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default BookingTermsModal;