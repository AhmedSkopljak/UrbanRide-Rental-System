import React, { useEffect, useState } from 'react';
import { useAppContext } from "../context/AppContext.jsx";
import { toast } from 'react-hot-toast';

function Login() {
    const { axios, setShowLogin, setToken, navigate } = useAppContext();

    const [state, setState] = useState("login"); // "login" or "register"
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setShowLogin(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [setShowLogin]);

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        if (loading) return;

        setLoading(true);
        try {
            const { data } = await axios.post(`/api/user/${state}`, {
                ...(state === "register" && { name }),
                email,
                password
            });

            if (data.success) {
                setToken(data.token);
                localStorage.setItem('token', data.token);
                setShowLogin(false);
                toast.success(state === "login" ? "Logged in successfully!" : "Account created successfully!");
                navigate('/');
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full px-3.5 py-2.5 bg-slate-50/80 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 focus:outline-none transition-colors";

    return (
        <div
            onClick={() => setShowLogin(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-sm bg-white rounded-2xl border border-slate-200/80 shadow-xl overflow-hidden"
            >
                {/* Close button */}
                <button
                    type="button"
                    onClick={() => setShowLogin(false)}
                    aria-label="Close modal"
                    className="absolute top-4 right-4 size-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                    ✕
                </button>

                <form onSubmit={onSubmitHandler} className="p-6 sm:p-7 flex flex-col gap-5">
                    {/* Brand + Heading */}
                    <div className="space-y-3">
                        <div className="inline-flex items-center gap-2 select-none">
                            <img src="/logo.svg" alt="UrbanRide" className="h-6 w-auto" />
                            <span className="text-lg font-extrabold tracking-tight text-slate-900">
                                Urban<span className="text-primary">Ride</span>
                            </span>
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                                {state === "login" ? "Welcome back" : "Create your account"}
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                {state === "login"
                                    ? "Sign in to manage bookings and reserve vehicles."
                                    : "Join UrbanRide to book verified cars in minutes."}
                            </p>
                        </div>
                    </div>

                    {/* Segmented Switcher (matches TabbedCarForm style) */}
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
                        <button
                            type="button"
                            onClick={() => setState("login")}
                            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                state === "login"
                                    ? "bg-white text-slate-900 border border-slate-200/70"
                                    : "text-slate-500 hover:text-slate-800 border border-transparent"
                            }`}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            onClick={() => setState("register")}
                            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                state === "register"
                                    ? "bg-white text-slate-900 border border-slate-200/70"
                                    : "text-slate-500 hover:text-slate-800 border border-transparent"
                            }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Form Fields */}
                    <div className="space-y-3.5">
                        {state === "register" && (
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    placeholder="John Doe"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        )}

                        <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                                Email Address
                            </label>
                            <input
                                type="email"
                                placeholder="name@example.com"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                                Password
                            </label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={inputClass}
                            />
                        </div>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 bg-primary hover:bg-primary-dull text-white text-sm font-semibold rounded-lg shadow-sm shadow-primary/25 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading
                            ? (state === "register" ? "Creating account..." : "Signing in...")
                            : (state === "register" ? "Create Account" : "Sign In")}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;