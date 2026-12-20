import React, { useState, useEffect, useMemo } from 'react';
import { adminMenuLinks, assets } from "../../assets/assets.js";
import { NavLink, useLocation } from "react-router-dom";
import { useAppContext } from "../../context/AppContext.jsx";
import { toast } from "react-hot-toast";

function Sidebar() {
    const { user, fetchUser, axios } = useAppContext();
    const location = useLocation();
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);

    // Close mobile drawer on route change
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    // Safe object URL lifecycle to prevent memory leaks
    useEffect(() => {
        if (!image) {
            setImagePreview(null);
            return;
        }
        const url = URL.createObjectURL(image);
        setImagePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);

    // Lock body scroll when mobile drawer is open
    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    const updateImage = async () => {
        if (!image) return;

        try {
            const formData = new FormData();
            formData.append('image', image);

            const { data } = await axios.patch('/api/User/update-image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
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

    const allLinks = useMemo(() => [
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
    ], []);

    const activeLink = allLinks.find(l => l.path === location.pathname);

    const sidebarInner = (
        <div className="flex flex-col h-full bg-white">
            {/* Profile section */}
            <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-100">
                <div className="group relative size-10 rounded-full overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                    <label htmlFor="admin-avatar-upload" className="cursor-pointer block w-full h-full">
                        <img
                            src={imagePreview || user?.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200"}
                            alt="Admin avatar"
                            className="w-full h-full object-cover"
                        />
                        <input
                            type="file"
                            id="admin-avatar-upload"
                            accept="image/*"
                            hidden
                            onChange={e => setImage(e.target.files?.[0] || null)}
                        />
                        <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <img src={assets.edit_icon} alt="" className="w-3.5 h-3.5 brightness-0 invert" />
                        </div>
                    </label>
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                        {user?.name || "Admin"}
                    </p>
                    <p className="text-[11px] font-medium text-slate-400">
                        Administrator
                    </p>

                    {image && (
                        <button
                            type="button"
                            onClick={updateImage}
                            className="mt-1.5 bg-primary text-white px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide cursor-pointer hover:bg-primary-dull transition-colors"
                        >
                            Save Photo
                        </button>
                    )}
                </div>

                {/* Close button on mobile drawer */}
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

            {/* Navigation Links */}
            <div className="px-3 pt-4 pb-2 flex-1 overflow-y-auto">
                <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Fleet & Operations
                </p>
                <nav className="space-y-0.5">
                    {allLinks.map((link) => {
                        const isActive = link.path === location.pathname;
                        return (
                            <NavLink
                                to={link.path}
                                key={link.path}
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                                    isActive
                                        ? 'bg-primary text-white'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                                }`}
                            >
                                <img
                                    src={isActive ? link.coloredIcon : link.icon}
                                    alt=""
                                    className={`size-4 shrink-0 ${
                                        isActive ? 'brightness-0 invert' : 'opacity-65'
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
            {/* MOBILE BAR (< md) — sits cleanly below h-14 NavbarAdmin */}
            <div className="md:hidden flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200/80 sticky top-14 z-30">
                <button
                    type="button"
                    onClick={() => setMobileOpen(true)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                    <span>Menu</span>
                </button>

                <span className="text-xs font-semibold text-slate-700">
                    {activeLink?.name || "Dashboard"}
                </span>
            </div>

            {/* MOBILE SLIDE-OVER DRAWER */}
            {mobileOpen && (
                <div className="md:hidden fixed inset-0 z-50 flex">
                    <div
                        onClick={() => setMobileOpen(false)}
                        className="fixed inset-0 bg-slate-950/35"
                    />
                    <aside className="relative w-64 max-w-[80vw] h-full bg-white border-r border-slate-200 z-10">
                        {sidebarInner}
                    </aside>
                </div>
            )}

            {/* DESKTOP SIDEBAR (md+) */}
            <aside className="hidden md:block w-56 shrink-0 border-r border-slate-200/80 bg-white sticky top-14 h-[calc(100vh-3.5rem)]">
                {sidebarInner}
            </aside>
        </>
    );
}

export default Sidebar;