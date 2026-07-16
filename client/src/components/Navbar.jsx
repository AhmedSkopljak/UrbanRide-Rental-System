import React, { useState, useEffect } from 'react';
import { assets, menuLinks } from "../assets/assets.js";
import { useLocation, Link, useNavigate } from "react-router-dom";

function Navbar({ setShowLogin }) {
    const location = useLocation();
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

    // Zatvori mobilni meni kada se promijeni ruta
    useEffect(() => {
        setOpen(false);
    }, [location.pathname]);

    // Spriječi skrolanje pozadine kada je mobilni meni otvoren
    useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [open]);

    return (
        <header className={`sticky top-0 z-50 flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 text-gray-600 border-b border-gray-100/80 backdrop-blur-md transition-all duration-300
         ${location.pathname === "/" ? "bg-white/90" : "bg-white/95"}`}>

            {/* LOGO */}
            <Link to="/" className="flex items-center gap-2.5 group relative z-50">
                <img src={assets.logo} alt="logo" className="h-7 w-auto object-contain" />
                <h1 className="text-xl font-extrabold tracking-tight text-gray-900 group-hover:text-primary transition-colors duration-200">
                    Urban<span className="text-primary font-bold">Ride</span>
                </h1>
            </Link>

            {/* NAV LINKOVI & KONTROLE CONTEJNER */}
            <div className={`
                /* Mobilni raspored - fiksiran na cijeli ekran */
                fixed inset-0 h-screen w-full bg-white flex flex-col items-center justify-center gap-8 px-6 py-24 z-40 transition-all duration-300 ease-in-out
                
                /* Ako je otvoren prikazuje se kao flex, ako je zatvoren potpuno je HIDDEN (skriven i ne gura ekran) */
                ${open ? "flex opacity-100 pointer-events-auto" : "hidden opacity-0 pointer-events-none"}
                
                /* Desktop raspored (sm: i više) - poništava mobilne stilove */
                sm:flex sm:static sm:h-auto sm:w-auto sm:bg-transparent sm:flex-row sm:items-center sm:gap-6 md:gap-8 sm:p-0 sm:opacity-100 sm:pointer-events-auto
            `}>

                {/* Linkovi */}
                <nav className="flex flex-col sm:flex-row items-center gap-6 sm:gap-6 md:gap-8 w-full sm:w-auto text-center">
                    {menuLinks.map((link, index) => {
                        const isActive = location.pathname === link.path;
                        return (
                            <Link
                                key={index}
                                to={link.path}
                                className={`text-base sm:text-sm font-semibold tracking-wide transition-all duration-200 py-1.5 px-3 rounded-full
                                    ${isActive
                                    ? "text-primary bg-primary/5 sm:bg-primary/5"
                                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50/80"
                                }`}
                            >
                                {link.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* Pretraga */}
                <div className="hidden lg:flex items-center text-sm gap-2 bg-gray-50 hover:bg-gray-100/70 border border-gray-100 px-4 py-1.5 rounded-full max-w-56 transition-all focus-within:border-primary/30 focus-within:bg-white focus-within:shadow-sm">
                    <input
                        type="text"
                        className="w-full bg-transparent outline-none placeholder-gray-400 text-gray-800 text-xs font-medium"
                        placeholder="Search vehicles..."
                    />
                    <img src={assets.search_icon} alt="search" className="h-4 w-4 opacity-60" />
                </div>

                {/* Akcijski Dugmići */}
                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 w-full sm:w-auto mt-4 sm:mt-0">
                    <button
                        className="w-full sm:w-auto cursor-pointer text-sm font-bold text-gray-700 hover:text-primary transition-colors py-2 px-4 rounded-full hover:bg-gray-50 sm:hover:bg-transparent"
                        onClick={() => navigate("/owner")}
                    >
                        Dashboard
                    </button>

                    <button
                        onClick={() => setShowLogin(true)}
                        className="w-full sm:w-auto cursor-pointer px-6 sm:px-8 py-2.5 sm:py-2 bg-primary hover:bg-primary-dull text-sm font-semibold tracking-wide text-white rounded-full shadow-md hover:shadow-lg hover:shadow-primary/10 transition-all duration-200"
                    >
                        Login
                    </button>
                </div>
            </div>

            {/* HAMBURGER DUGME */}
            <button
                className="sm:hidden cursor-pointer p-2 -mr-2 text-gray-700 hover:text-primary transition-colors z-50 relative focus:outline-none"
                aria-label="Menu"
                onClick={() => setOpen(!open)}
            >
                <div className="w-6 h-5 flex flex-col justify-between items-end relative">
                    <span className={`h-0.5 bg-current rounded transition-all duration-300 ${open ? "w-6 rotate-45 translate-y-2" : "w-6"}`}></span>
                    <span className={`h-0.5 bg-current rounded transition-all duration-300 ${open ? "w-0 opacity-0" : "w-4"}`}></span>
                    <span className={`h-0.5 bg-current rounded transition-all duration-300 ${open ? "w-6 -rotate-45 -translate-y-2.5" : "w-5"}`}></span>
                </div>
            </button>
        </header>
    );
}

export default Navbar;