import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext.jsx';
import { toast } from 'react-hot-toast';

function Banner() {
    const { axios } = useAppContext();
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
        <section className="px-6 md:px-16 lg:px-24 xl:px-32 py-16 md:py-24">
            <div className="max-w-5xl mx-auto bg-white rounded-[2rem] p-8 md:p-16 shadow-[0_20px_50px_rgba(0,0,0,0.03)] border border-gray-100/80 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-10">

                {/* Suptilni sjaj u pozadini */}
                <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

                {/* Tekstualni dio */}
                <div className="flex-1 space-y-3 text-center lg:text-left relative z-10 max-w-lg">
                    <span className="text-xs font-bold text-primary uppercase tracking-widest bg-primary/5 px-3.5 py-1.5 rounded-full">
                        Exclusive Club
                    </span>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                        Keep Up With <br className="hidden sm:inline" />
                        <span className="text-primary">Premium</span> Offers
                    </h2>
                    <p className="text-sm sm:text-base text-gray-500 font-medium">
                        Subscribe to our newsletter and receive exclusive rental deals, travel guides, and early access to new fleet additions.
                    </p>
                </div>

                {/* Čista dizajn forma */}
                <div className="w-full lg:w-auto flex-1 max-w-md relative z-10">
                    <form
                        onSubmit={handleSubscribe}
                        className="flex flex-col sm:flex-row items-stretch bg-gray-50 hover:bg-gray-100/50 focus-within:bg-white border border-gray-100 focus-within:border-primary/20 focus-within:shadow-[0_10px_30px_rgba(0,0,0,0.04)] rounded-2xl sm:rounded-full p-2 gap-2 transition-all duration-300 w-full"
                    >
                        <div className="flex items-center gap-3 px-4 py-2 sm:py-0 flex-1 min-w-0">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                                placeholder="Enter your email address"
                                className="w-full bg-transparent outline-none text-sm font-medium text-gray-800 placeholder-gray-400 disabled:opacity-60"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="cursor-pointer bg-primary hover:bg-primary-dull disabled:opacity-60 text-white text-sm font-semibold px-6 py-3.5 sm:py-3 rounded-xl sm:rounded-full shadow-md hover:shadow-lg hover:shadow-primary/10 transition-all duration-200 shrink-0"
                        >
                            {loading ? "Subscribing..." : "Subscribe"}
                        </button>
                    </form>

                    <p className="text-[11px] text-gray-400 text-center lg:text-left mt-3 font-medium">
                        No spam. Unsubscribe anytime via email link or profile settings.
                    </p>
                </div>

            </div>
        </section>
    );
}

export default Banner;