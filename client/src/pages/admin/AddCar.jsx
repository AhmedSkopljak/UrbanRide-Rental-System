import React, { useState } from 'react';
import Title from "../../components/admin/Title.jsx";
import { assets } from "../../assets/assets.js";

function AddCar() {
    const currency = import.meta.env.VITE_CURRENCY;
    const [image, setImage] = useState(null);
    const [car, setCar] = useState({
        brand: '',
        model: '',
        year: '',
        pricePerDay: '',
        category: '',
        transmission: '',
        fuel_type: '',
        seating_capacity: '',
        location: '',
        description: '',
    });

    const onSubmitHandler = async (e) => {
        e.preventDefault();
    };

    return (
        <div className="px-6 py-10 md:px-12 flex-1 max-w-5xl mx-auto text-sm">
            <Title
                title={"Add New Car"}
                subTitle={"Add a new car with custom specifications and pricing."}
            />

            <form onSubmit={onSubmitHandler} className="mt-8 bg-white border border-slate-100 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
                    <label htmlFor="car-image" className="cursor-pointer shrink-0">
                        <div className="size-20 rounded-xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center hover:border-slate-300 transition-colors">
                            <img
                                src={image ? URL.createObjectURL(image) : assets.upload_icon}
                                alt="car preview"
                                className={image ? "w-full h-full object-cover" : "w-6 h-6 opacity-40"}
                            />
                        </div>
                        <input
                            type="file"
                            id="car-image"
                            accept="image/*"
                            hidden
                            onChange={(e) => { setImage(e.target.files[0]); }}
                        />
                    </label>
                    <div>
                        <p className="font-semibold text-slate-800">Upload vehicle photo</p>
                        <p className="text-xs text-slate-400 mt-0.5">Recommended format: JPG, PNG or WEBP (Max 5MB)</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Brand</label>
                        <input
                            type="text"
                            placeholder="e.g. Mercedes, Audi, BMW..."
                            required
                            className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200"
                            value={car.brand}
                            onChange={e => setCar({ ...car, brand: e.target.value })}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Model</label>
                        <input
                            type="text"
                            placeholder="e.g. G-Class, A4, M8..."
                            required
                            className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200"
                            value={car.model}
                            onChange={e => setCar({ ...car, model: e.target.value })}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Year</label>
                        <input
                            type="number"
                            placeholder="2026"
                            required
                            className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200"
                            value={car.year}
                            onChange={e => setCar({ ...car, year: e.target.value })}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Daily Price ({currency})</label>
                        <input
                            type="number"
                            placeholder="199"
                            required
                            className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200"
                            value={car.pricePerDay}
                            onChange={e => setCar({ ...car, pricePerDay: e.target.value })}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Category</label>
                        <select
                            onChange={e => setCar({ ...car, category: e.target.value })}
                            value={car.category}
                            className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200 cursor-pointer"
                        >
                            <option value="">Select a Category</option>
                            <option value="Sedan">Sedan</option>
                            <option value="SUV">SUV</option>
                            <option value="Van">Van</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Transmission</label>
                        <select
                            onChange={e => setCar({ ...car, transmission: e.target.value })}
                            value={car.transmission}
                            className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200 cursor-pointer"
                        >
                            <option value="">Select Transmission</option>
                            <option value="Automatic">Automatic</option>
                            <option value="Manual">Manual</option>
                            <option value="Semi-automatic">Semi-automatic</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Fuel Type</label>
                        <select
                            onChange={e => setCar({ ...car, fuel_type: e.target.value })}
                            value={car.fuel_type}
                            className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200 cursor-pointer"
                        >
                            <option value="">Select Fuel Type</option>
                            <option value="Gas">Gas</option>
                            <option value="Diesel">Diesel</option>
                            <option value="Petrol">Petrol</option>
                            <option value="Electric">Electric</option>
                            <option value="Hybrid">Hybrid</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Seating Capacity</label>
                        <input
                            type="number"
                            placeholder="5"
                            required
                            className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200"
                            value={car.seating_capacity}
                            onChange={e => setCar({ ...car, seating_capacity: e.target.value })}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Location</label>
                    <select
                        onChange={e => setCar({ ...car, location: e.target.value })}
                        value={car.location}
                        className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200 cursor-pointer"
                    >
                        <option value="">Select Location</option>
                        <option value="New York">New York</option>
                        <option value="Los Angeles">Los Angeles</option>
                        <option value="Houston">Houston</option>
                        <option value="Chicago">Chicago</option>
                    </select>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Description</label>
                    <textarea
                        rows={4}
                        placeholder="Add key features, condition, or special rental rules..."
                        required
                        className="px-4 py-2.5 bg-slate-50/30 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-200 resize-none"
                        value={car.description}
                        onChange={e => setCar({ ...car, description: e.target.value })}
                    />
                </div>

                <div className="pt-2">
                    <button className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold cursor-pointer shadow-sm hover:opacity-90 active:scale-[0.99] transition-all duration-200">
                        <img src={assets.tick_icon} alt="" className="w-4 h-4 brightness-0 invert" />
                        List Your Car
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AddCar;