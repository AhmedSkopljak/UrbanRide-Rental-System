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
        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-12 md:py-16">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                {/* Text */}
                <div className="max-w-md space-y-2.5 text-center lg:text-left mx-auto lg:mx-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        Newsletter
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                        Get early access to new deals and fleet additions
                    </h2>
                    <p className="text-sm text-slate-500 leading-relaxed">
                        Occasional updates on seasonal discounts, new vehicles in BiH, and weekend trip tips.
                    </p>
                </div>

                {/* Form */}
                <div className="w-full lg:w-auto lg:min-w-[380px] max-w-md mx-auto lg:mx-0">
                    <form
                        onSubmit={handleSubscribe}
                        className="flex flex-col sm:flex-row gap-2.5"
                    >
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                            placeholder="Enter your email address"
                            className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-slate-400 transition-colors disabled:opacity-60"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="cursor-pointer bg-primary hover:opacity-90 disabled:opacity-60 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-opacity shrink-0"
                        >
                            {loading ? "Subscribing..." : "Subscribe"}
                        </button>
                    </form>

                    <p className="text-[11px] text-slate-400 text-center lg:text-left mt-3">
                        No spam. Unsubscribe anytime via email link or profile settings.
                    </p>
                </div>
            </div>
        </section>
    );
}

export default Banner;