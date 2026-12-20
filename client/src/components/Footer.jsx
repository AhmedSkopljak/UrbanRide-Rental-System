import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { assets } from '../assets/assets.js';
import { useAppContext } from '../context/AppContext.jsx';
import { toast } from 'react-hot-toast';

export default function Footer() {
    const { axios, user, setShowLogin } = useAppContext();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubscribe = async (e) => {
        e.preventDefault();

        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            toast.error("Please enter your email address.");
            return;
        }

        try {
            setLoading(true);
            const { data } = await axios.post('/api/Newsletter/subscribe', {
                email: trimmedEmail
            });

            if (data.success) {
                toast.success(data.message || "Thank you for subscribing!");
                setEmail('');
            } else {
                toast.error(data.message || "Subscription failed.");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Unable to subscribe right now.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <footer className="mt-16 md:mt-24 w-full border-t border-slate-200/80 bg-white text-slate-500">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-16 pt-12 pb-8">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 border-b border-slate-100 pb-10">

                    {/* Column 1: Brand and contact details */}
                    <div className="md:col-span-5 space-y-4">
                        <Link
                            to="/"
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="inline-flex items-center gap-2.5"
                        >
                            <img src={assets.logo} alt="UrbanRide" className="h-6 w-auto object-contain" />
                            <span className="text-xl font-extrabold tracking-tight text-slate-900">
                                Urban<span className="text-primary">Ride</span>
                            </span>
                        </Link>

                        <p className="text-sm leading-relaxed text-slate-500 max-w-sm">
                            Reliable car rental platform offering verified vehicles, transparent daily pricing, and seamless online booking.
                        </p>

                        <div className="space-y-2 pt-1 text-xs font-medium text-slate-500">
                            <div className="flex items-center gap-2.5">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4 text-primary shrink-0">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                                </svg>
                                <span>Sarajevska cesta 42, Sarajevo</span>
                            </div>

                            <div className="flex items-center gap-2.5">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4 text-primary shrink-0">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.387a12.035 12.035 0 0 1-7.143-7.143c-.156-.441.01-.928.387-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.75Z" />
                                </svg>
                                <a href="tel:+38761123456" className="hover:text-slate-900 transition-colors">
                                    +387 61 123 456
                                </a>
                            </div>

                            <div className="flex items-center gap-2.5">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4 text-primary shrink-0">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                                </svg>
                                <a href="mailto:support@urbanride.ba" className="hover:text-slate-900 transition-colors">
                                    support@urbanride.ba
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Column 2: Navigation */}
                    <div className="md:col-span-3">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-900 mb-4">
                            Platform
                        </h3>
                        <ul className="space-y-2.5 text-sm">
                            <li>
                                <Link to="/" className="hover:text-slate-900 transition-colors">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link to="/cars" className="hover:text-slate-900 transition-colors">
                                    Browse Fleet
                                </Link>
                            </li>
                            <li>
                                <Link to="/about" className="hover:text-slate-900 transition-colors">
                                    About Us
                                </Link>
                            </li>
                            {user ? (
                                <>
                                    <li>
                                        <Link to="/my-reservations" className="hover:text-slate-900 transition-colors">
                                            My Reservations
                                        </Link>
                                    </li>
                                    <li>
                                        <Link to="/profile" className="hover:text-slate-900 transition-colors">
                                            Driver Profile & KYC
                                        </Link>
                                    </li>
                                </>
                            ) : (
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => setShowLogin(true)}
                                        className="hover:text-slate-900 transition-colors cursor-pointer"
                                    >
                                        Sign In / Register
                                    </button>
                                </li>
                            )}
                        </ul>
                    </div>

                    {/* Column 3: Newsletter Form */}
                    <div className="md:col-span-4">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-900 mb-4">
                            Stay Updated
                        </h3>
                        <p className="text-sm text-slate-500 leading-relaxed mb-4">
                            Get notified about seasonal rental discounts and new vehicles added to our fleet.
                        </p>

                        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                                placeholder="Enter your email"
                                className="w-full sm:flex-1 min-w-0 h-10 px-3.5 rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-primary transition-colors disabled:opacity-60"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full sm:w-auto h-10 px-5 rounded-lg bg-primary hover:bg-primary-dull disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                            >
                                {loading ? "Saving..." : "Subscribe"}
                            </button>
                        </form>

                        <p className="text-[11px] text-slate-400 mt-2.5">
                            No spam. Unsubscribe anytime via email link or profile settings.
                        </p>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
                    <p>
                        © {new Date().getFullYear()} <span className="font-semibold text-slate-600">UrbanRide</span> — Ahmed Skopljak. All rights reserved.
                    </p>
                    <p className="text-[11px]">
                        Sarajevo, Bosnia and Herzegovina
                    </p>
                </div>
            </div>
        </footer>
    );
}