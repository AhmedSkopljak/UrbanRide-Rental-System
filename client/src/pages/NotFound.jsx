import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext.jsx';

function NotFound() {
    const navigate = useNavigate();
    const { isAdmin } = useAppContext();

    return (
        <div className="min-h-[75vh] bg-white flex items-center justify-center px-6 py-20">
            <div className="max-w-lg w-full text-center space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold uppercase tracking-[0.18em]">
                    <span className="size-1.5 rounded-full bg-primary" />
                    <span>Error 404</span>
                </div>

                <h1 className="text-4xl sm:text-5xl font-bold text-slate-950 tracking-tight">
                    Wrong turn — page not found.
                </h1>

                <p className="text-sm sm:text-[15px] text-slate-500 leading-relaxed max-w-md mx-auto">
                    The page you’re looking for may have been moved, removed, or the link might be outdated. Let’s get you back on track.
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                        ← Go Back
                    </button>

                    {isAdmin ? (
                        <Link
                            to="/admin"
                            className="px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors"
                        >
                            Back to Dashboard
                        </Link>
                    ) : (
                        <>
                            <Link
                                to="/"
                                className="px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors"
                            >
                                Back to Home
                            </Link>

                            <Link
                                to="/cars"
                                className="px-5 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-xs sm:text-sm font-semibold transition-opacity"
                            >
                                Explore Fleet
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default NotFound;