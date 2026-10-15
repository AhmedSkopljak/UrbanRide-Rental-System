import React, { useState } from 'react';
import {useAppContext} from "../context/AppContext.jsx";
import { toast } from 'react-hot-toast';

function Login() {
    const {axios, setShowLogin, setToken, navigate} = useAppContext();

    const [state, setState] = useState("login"); // "login" ili "register"
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        try {
            // Dinamički endpoint zavisno od stanja: /api/user/login ili /api/user/register
            const { data } = await axios.post(`/api/user/${state}`, {
                ...(state === "register" && { name }), // Sadrži name samo ako je registracija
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
        }
    };

    return (
        <div
            onClick={() => setShowLogin(false)}
            className="fixed inset-0 z-50 flex items-center justify-center text-sm text-slate-600 bg-black/50 p-4 backdrop-blur-sm"
        >
            <form
                onSubmit={onSubmitHandler}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-sm bg-white rounded-2xl p-6 md:p-8 shadow-2xl border border-slate-100 flex flex-col gap-4"
            >
                {/* Gumb za zatvaranje (X) */}
                <button
                    type="button"
                    onClick={() => setShowLogin(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
                >
                    ✕
                </button>

                {/* Naslov */}
                <div className="text-center mb-1">
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                        <span className="text-primary">User</span> {state === "login" ? "Login" : "Sign Up"}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                        {state === "login"
                            ? "Welcome back! Please enter your details."
                            : "Create an account to start booking vehicles."}
                    </p>
                </div>

                {/* Name polje (Prikazuje se samo pri registraciji) */}
                {state === "register" && (
                    <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-primary focus:outline-none transition-all duration-200"
                        />
                    </div>
                )}

                {/* Email polje */}
                <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</label>
                    <input
                        type="email"
                        placeholder="user@example.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-primary focus:outline-none transition-all duration-200"
                    />
                </div>

                {/* Password polje */}
                <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Password</label>
                    <input
                        type="password"
                        placeholder="••••••••"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-primary focus:outline-none transition-all duration-200"
                    />
                </div>

                {/* Prebacivanje između Login / Register */}
                {state === "register" ? (
                    <p className="text-xs text-slate-500 text-center">
                        Already have an account?{" "}
                        <span
                            onClick={() => setState("login")}
                            className="text-primary font-semibold cursor-pointer hover:underline"
                        >
                            click here
                        </span>
                    </p>
                ) : (
                    <p className="text-xs text-slate-500 text-center">
                        Create an account?{" "}
                        <span
                            onClick={() => setState("register")}
                            className="text-primary font-semibold cursor-pointer hover:underline"
                        >
                            click here
                        </span>
                    </p>
                )}

                {/* Submit Gumb */}
                <button
                    type="submit"
                    className="w-full py-3 bg-primary hover:bg-primary-dull text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer mt-1 active:scale-[0.99]"
                >
                    {state === "register" ? "Create Account" : "Login"}
                </button>
            </form>
        </div>
    );
}

export default Login;