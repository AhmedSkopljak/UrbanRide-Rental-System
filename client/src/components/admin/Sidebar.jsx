import React, { useState } from 'react';
import { adminMenuLinks, assets, dummyAdminData } from "../../assets/assets.js";
import { NavLink, useLocation } from "react-router-dom";

function Sidebar() {
    const user = dummyAdminData;
    const location = useLocation();
    const [image, setImage] = useState('');

    const updateImage = async () => {
        user.image = URL.createObjectURL(image);
        setImage('');
    }

    return (
        <div className="relative min-h-screen md:flex flex-col items-center pt-10 max-w-16 md:max-w-64 w-full border-r border-slate-100 bg-white text-sm shrink-0">
            <div className="relative flex flex-col items-center px-4 w-full pb-6 border-b border-slate-50">
                <div className="group relative size-16 md:size-20 rounded-full overflow-hidden ring-4 ring-slate-50 shadow-sm transition-all duration-300 hover:ring-indigo-50">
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
                            <img src={assets.edit_icon} alt="edit" className="w-4 h-4 brightness-0 invert" />
                        </div>
                    </label>
                </div>

                {image && (
                    <button
                        onClick={updateImage}
                        className="mt-3 flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer shadow-sm hover:bg-emerald-100 transition-colors duration-200"
                    >
                        Save
                        <img src={assets.check_icon} width={11} className="brightness-0 saturate-100 sepia-[100%] hue-rotate-[90deg]" alt="" />
                    </button>
                )}

                <p className="mt-3 text-sm font-semibold text-slate-800 tracking-tight max-md:hidden">
                    {user?.name}
                </p>
                <p className="text-[11px] text-slate-400 font-medium tracking-wide max-md:hidden uppercase mt-0.5">
                    Administrator
                </p>
            </div>

            <div className="w-full px-3 mt-6 space-y-1">
                {adminMenuLinks.map((link, index) => {
                    const isActive = link.path === location.pathname;
                    return (
                        <NavLink
                            to={link.path}
                            key={index}
                            className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium transition-all duration-200 group ${
                                isActive
                                    ? 'bg-slate-950 text-white shadow-md shadow-slate-950/10'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                        >
                            <img
                                src={isActive ? link.coloredIcon : link.icon}
                                alt={link.name}
                                className={`w-4 h-4 transition-transform duration-200 group-hover:scale-105 ${isActive ? 'brightness-0 invert' : 'opacity-70 group-hover:opacity-100'}`}
                            />
                            <span className="max-md:hidden tracking-wide text-[13px]">{link.name}</span>
                        </NavLink>
                    );
                })}
            </div>
        </div>
    );
}

export default Sidebar;