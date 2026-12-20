import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import { toast } from 'react-hot-toast';

const formatReviewDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

function StarRating({ value, interactive = false, onChange, size = 'w-4 h-4' }) {
    const [hovered, setHovered] = useState(0);

    return (
        <div className="inline-flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= (hovered || value);
                return (
                    <button
                        key={star}
                        type="button"
                        disabled={!interactive}
                        onClick={() => interactive && onChange?.(star)}
                        onMouseEnter={() => interactive && setHovered(star)}
                        onMouseLeave={() => interactive && setHovered(0)}
                        className={interactive ? 'cursor-pointer p-0.5' : 'cursor-default'}
                        aria-label={`${star} stars`}
                    >
                        <svg
                            className={`${size} transition-colors ${
                                filled ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'
                            }`}
                            viewBox="0 0 20 20"
                        >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                    </button>
                );
            })}
        </div>
    );
}

function CarReviewsSection({ carId }) {
    const { axios, token, user, isAdmin, fetchCars } = useAppContext();

    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [loading, setLoading] = useState(true);

    const [eligibility, setEligibility] = useState({
        canReview: false,
        alreadyReviewed: false,
        hasCompletedRental: false
    });

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(`/api/CarReviews/car/${carId}`);
            if (data.success) {
                setReviews(data.reviews || []);
                setAverageRating(data.averageRating || 0);
                setTotalReviews(data.totalReviews || 0);
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchEligibility = async () => {
        if (!token) {
            setEligibility({ canReview: false, alreadyReviewed: false, hasCompletedRental: false });
            return;
        }

        try {
            const { data } = await axios.get(`/api/CarReviews/car/${carId}/eligibility`);
            if (data.success) {
                setEligibility({
                    canReview: data.canReview,
                    alreadyReviewed: data.alreadyReviewed,
                    hasCompletedRental: data.hasCompletedRental
                });
            }
        } catch (error) {
            console.error('Error checking review eligibility:', error);
        }
    };

    useEffect(() => {
        if (carId) {
            fetchReviews();
            fetchEligibility();
        }
    }, [carId, token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        if (comment.trim().length < 5) {
            toast.error('Please write at least 5 characters.');
            return;
        }

        try {
            setSubmitting(true);
            const { data } = await axios.post('/api/CarReviews', {
                carId: Number(carId),
                rating,
                comment: comment.trim()
            });

            if (data.success) {
                toast.success(data.message || 'Review published.');
                setComment('');
                setRating(5);
                await Promise.all([fetchReviews(), fetchEligibility(), fetchCars()]);
            } else {
                toast.error(data.message || 'Failed to submit review.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Unable to submit review.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (reviewId) => {
        try {
            const { data } = await axios.delete(`/api/CarReviews/${reviewId}`);
            if (data.success) {
                toast.success(data.message || 'Review removed.');
                await Promise.all([fetchReviews(), fetchEligibility(), fetchCars()]);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete review.');
        }
    };

    return (
        <section className="pt-8 border-t border-slate-100 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                        Reviews
                    </h2>
                    {totalReviews > 0 && (
                        <div className="flex items-center gap-1.5 text-sm text-slate-600">
                            <span className="font-semibold text-slate-900">{averageRating.toFixed(1)}</span>
                            <StarRating value={Math.round(averageRating)} size="w-3.5 h-3.5" />
                            <span className="text-slate-400">· {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}</span>
                        </div>
                    )}
                </div>

                {(!token || (!eligibility.canReview && !eligibility.alreadyReviewed)) && (
                    <span className="text-xs text-slate-400">
                        Available after a completed trip
                    </span>
                )}
            </div>

            {token && eligibility.canReview && (
                <form
                    onSubmit={handleSubmit}
                    className="rounded-xl border border-slate-200/80 bg-white p-5 space-y-3.5"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                            Leave a review for your trip
                        </span>
                        <StarRating value={rating} interactive onChange={setRating} size="w-5 h-5" />
                    </div>

                    <textarea
                        rows={3}
                        required
                        minLength={5}
                        maxLength={1000}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share a few words about the car, comfort, or pickup experience..."
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-slate-400 outline-none p-3 text-sm text-slate-800 placeholder-slate-400 transition-colors resize-none"
                    />

                    <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-400">
                            {comment.trim().length}/1000
                        </span>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {submitting ? 'Posting...' : 'Post review'}
                        </button>
                    </div>
                </form>
            )}

            {loading ? (
                <p className="text-xs text-slate-400 py-4">Loading reviews...</p>
            ) : reviews.length === 0 ? (
                <p className="text-sm text-slate-400 py-2">
                    No reviews yet. Drivers who complete a trip with this vehicle can share their feedback here.
                </p>
            ) : (
                <div className="divide-y divide-slate-100">
                    {reviews.map((rev) => {
                        const initials = (rev.userName || 'D').slice(0, 2).toUpperCase();
                        const canDelete = isAdmin || (user && Number(user.id) === Number(rev.userId));

                        return (
                            <article key={rev.id} className="py-5 first:pt-0 last:pb-0 space-y-2">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        {rev.userImage ? (
                                            <img
                                                src={rev.userImage}
                                                alt={rev.userName}
                                                loading="lazy"
                                                decoding="async"
                                                className="size-9 rounded-full object-cover border border-slate-200 shrink-0"
                                            />
                                        ) : (
                                            <div className="size-9 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center shrink-0">
                                                {initials}
                                            </div>
                                        )}

                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-semibold text-slate-900">
                                                    {rev.userName}
                                                </span>
                                                <span className="text-[11px] text-emerald-600 font-medium">
                                                    Verified trip
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-400">
                                                {formatReviewDate(rev.createdAt)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <StarRating value={rev.rating} size="w-3.5 h-3.5" />
                                        {canDelete && (
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(rev.id)}
                                                className="text-xs text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <p className="text-sm text-slate-600 leading-relaxed pl-12">
                                    {rev.comment}
                                </p>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default CarReviewsSection;