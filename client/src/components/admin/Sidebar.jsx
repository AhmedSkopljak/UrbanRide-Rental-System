import React, { useState } from 'react';
import { adminMenuLinks, assets, dummyAdminData } from "../../assets/assets.js";
import { NavLink, useLocation } from "react-router-dom";
import { useAppContext } from "../../context/AppContext.jsx";
import { toast } from "react-hot-toast";

function Sidebar() {
    const { user, fetchUser, axios } = useAppContext();
    const location = useLocation();
    const [image, setImage] = useState('');

    const updateImage = async () => {
        if (!image) return;

        try {
            const formData = new FormData();
            formData.append('image', image);

            // Poziv tvoje PATCH rute na backendu
            const { data } = await axios.patch('/api/User/update-image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (data.success) {
                toast.success(data.message || 'Profile image updated successfully!');
                await fetchUser(); // Osvježava podatke o korisniku u stanju
                setImage(null);
            } else {
                toast.error(data.message || 'Failed to update image.');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Error updating image.');
        }
    };

    return (
        <aside className="min-h-screen w-16 md:w-64 border-r border-slate-100 bg-white text-sm shrink-0 transition-all duration-300 flex flex-col items-center md:items-stretch pt-8 pb-6">

            {/* Profil sekcija */}
            <div className="flex flex-col items-center px-2 md:px-6 w-full pb-6 border-b border-slate-100/80">
                <div className="group relative size-10 md:size-20 rounded-full overflow-hidden ring-2 md:ring-4 ring-slate-100 shadow-sm transition-all duration-300 shrink-0">
                    <label htmlFor="image" className="cursor-pointer block w-full h-full">
                        <img
                            src={image ? URL.createObjectURL(image) : user?.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200"}
                            alt="avatar"
                            className="w-full h-full object-cover"
                        />
                        <input
                            type="file"
                            id="image"
                            accept="image/*"
                            hidden
                            onChange={e => setImage(e.target.files[0])}
                        />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200">
                            <img src={assets.edit_icon} alt="edit" className="w-3.5 h-3.5 md:w-4 md:h-4 brightness-0 invert" />
                        </div>
                    </label>
                </div>

                {image && (
                    <button
                        onClick={updateImage}
                        className="mt-3 flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider cursor-pointer shadow-sm hover:bg-emerald-100 transition-colors duration-200"
                    >
                        <span>Save</span>
                        <img src={assets.check_icon} width={10} className="brightness-0 saturate-100 sepia-[100%] hue-rotate-[90deg]" alt="" />
                    </button>
                )}

                <div className="hidden md:flex flex-col items-center text-center mt-3">
                    <p className="text-sm font-semibold text-slate-900 tracking-tight">
                        {user?.name}
                    </p>
                    <p className="text-[11px] text-slate-400 font-medium tracking-wide uppercase mt-0.5">
                        Administrator
                    </p>
                </div>
            </div>

            {/* Navigacijski Linkovi */}
            <nav className="w-full px-2 md:px-4 mt-6 space-y-1.5">
                {adminMenuLinks.map((link, index) => {
                    const isActive = link.path === location.pathname;
                    return (
                        <NavLink
                            to={link.path}
                            key={index}
                            title={link.name}
                            className={`flex items-center justify-center md:justify-start gap-3 w-full p-3 md:px-4 md:py-3 rounded-xl font-medium transition-all duration-200 group ${
                                isActive
                                    ? 'bg-slate-950 text-white shadow-md shadow-slate-950/10'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                        >
                            <img
                                src={isActive ? link.coloredIcon : link.icon}
                                alt={link.name}
                                className={`size-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'brightness-0 invert' : 'opacity-70 group-hover:opacity-100'}`}
                            />
                            <span className="hidden md:inline tracking-wide text-[13px] truncate">{link.name}</span>
                        </NavLink>
                    );
                })}

                {/* Novi link za verifikaciju vozača */}
                <NavLink
                    to="/admin/manage-users"
                    title="Verify Drivers"
                    className={`flex items-center justify-center md:justify-start gap-3 w-full p-3 md:px-4 md:py-3 rounded-xl font-medium transition-all duration-200 group ${
                        location.pathname === '/admin/manage-users'
                            ? 'bg-slate-950 text-white shadow-md shadow-slate-950/10'
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                    <img
                        src={assets.users_icon}
                        alt="Verify Drivers"
                        className={`size-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                            location.pathname === '/admin/manage-users' ? 'brightness-0 invert' : 'opacity-70 group-hover:opacity-100'
                        }`}
                    />
                    <span className="hidden md:inline tracking-wide text-[13px] truncate">Verify Drivers</span>
                </NavLink>
            </nav>
        </aside>
    );
}

export default Sidebar;