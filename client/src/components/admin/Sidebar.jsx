import React, { useState, useEffect } from 'react';
import { adminMenuLinks, assets } from "../../assets/assets.js";
import { NavLink, useLocation } from "react-router-dom";
import { useAppContext } from "../../context/AppContext.jsx";
import { toast } from "react-hot-toast";

function Sidebar() {
    const { user, fetchUser, axios } = useAppContext();
    const location = useLocation();
    const [image, setImage] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);

    // Zatvori mobilni meni automatski kad admin klikne na link
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const updateImage = async () => {
        if (!image) return;

        try {
            const formData = new FormData();
            formData.append('image', image);

            const { data } = await axios.patch('/api/User/update-image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (data.success) {
                toast.success(data.message || 'Profile image updated successfully!');
                await fetchUser();
                setImage(null);
            } else {
                toast.error(data.message || 'Failed to update image.');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Error updating image.');
        }
    };

    const allLinks = [
        ...adminMenuLinks,
        {
            name: "Verify Drivers",
            path: "/admin/manage-users",
            icon: assets.users_icon,
            coloredIcon: assets.users_icon
        },
        {
            name: "Newsletter",
            path: "/admin/newsletter",
            icon: assets.listIcon || assets.dashboardIcon,
            coloredIcon: assets.listIconColored || assets.dashboardIconColored
        }
    ];

    const activeLink = allLinks.find(l => l.path === location.pathname);

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-white">
            {/* Profil sekcija */}
            <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-100">
                <div className="group relative size-11 rounded-full overflow-hidden ring-2 ring-slate-100 shrink-0">
                    <label htmlFor="admin-avatar-upload" className="cursor-pointer block w-full h-full">
                        <img
                            src={image ? URL.createObjectURL(image) : user?.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200"}
                            alt="avatar"
                            className="w-full h-full object-cover"
                        />
                        <input
                            type="file"
                            id="admin-avatar-upload"
                            accept="image/*"
                            hidden
                            onChange={e => setImage(e.target.files[0])}
                        />
                        <div className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <img src={assets.edit_icon} alt="edit" className="w-3.5 h-3.5 brightness-0 invert" />
                        </div>
                    </label>
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-slate-900 truncate">
                        {user?.name || "Admin"}
                    </p>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md mt-0.5">
                        Administrator
                    </span>

                    {image && (
                        <button
                            type="button"
                            onClick={updateImage}
                            className="mt-1.5 flex items-center gap-1 bg-emerald-600 text-white px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider cursor-pointer hover:bg-emerald-700 transition-colors"
                        >
                            <span>Save Photo</span>
                        </button>
                    )}
                </div>

                {/* Dugme za zatvaranje na mobilnom drawer-u */}
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                    aria-label="Close menu"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Navigacijski Linkovi — uvijek ikonica + puni naziv */}
            <div className="px-3 pt-4 pb-2">
                <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                    Fleet & Operations
                </p>
                <nav className="space-y-1">
                    {allLinks.map((link, index) => {
                        const isActive = link.path === location.pathname;
                        return (
                            <NavLink
                                to={link.path}
                                key={index}
                                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 group ${
                                    isActive
                                        ? 'bg-slate-950 text-white shadow-sm'
                                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
                                }`}
                            >
                                <img
                                    src={isActive ? link.coloredIcon : link.icon}
                                    alt={link.name}
                                    className={`size-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                                        isActive ? 'brightness-0 invert' : 'opacity-70 group-hover:opacity-100'
                                    }`}
                                />
                                <span className="truncate">{link.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>
            </div>
        </div>
    );

    return (
        <>
            {/* MOBILNA TRAKA (< md) — jasno pokazuje trenutnu sekciju i otvara puni meni */}
            <div className="md:hidden flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-100 sticky top-0 z-30">
                <button
                    type="button"
                    onClick={() => setMobileOpen(true)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                    <span>Admin Menu</span>
                </button>

                <span className="text-xs font-bold text-slate-700">
                    {activeLink?.name || "Dashboard"}
                </span>
            </div>

            {/* MOBILNI SLIDE-OVER DRAWER */}
            {mobileOpen && (
                <div className="md:hidden fixed inset-0 z-50 flex">
                    {/* Zatamnjena pozadina */}
                    <div
                        onClick={() => setMobileOpen(false)}
                        className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
                    />
                    {/* Lijevi panel sa punim tekstom */}
                    <aside className="relative w-64 max-w-[80vw] h-full bg-white shadow-2xl z-10">
                        <SidebarContent />
                    </aside>
                </div>
            )}

            {/* DESKTOP SIDEBAR (md+) — uvijek vidljivi nazivi i ikonice */}
            <aside className="hidden md:block w-56 shrink-0 border-r border-slate-100 bg-white sticky top-0 h-screen">
                <SidebarContent />
            </aside>
        </>
    );
}

export default Sidebar;