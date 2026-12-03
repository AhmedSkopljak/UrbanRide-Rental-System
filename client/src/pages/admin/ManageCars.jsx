import React, {useContext, useEffect, useState} from 'react';
import { dummyCarData } from "../../assets/assets.js";
import Title from "../../components/admin/Title.jsx";
import {useAppContext} from "../../context/AppContext.jsx";

function ManageCars() {
    const {currency, axios, isAdmin} = useAppContext();
    const [cars, setCars] = useState([]);

    const fetchCars = async () => {
        setCars(dummyCarData);
    };

    useEffect(() => {
        fetchCars();
    }, []);

    return (
        <div className="px-6 py-10 md:px-12 flex-1 max-w-6xl mx-auto text-sm">
            <Title
                title={"Manage Cars"}
                subTitle={"View, update, and manage your entire vehicle fleet in one place."}
            />

            <div className="mt-8 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/60 border-b border-slate-100 text-slate-400 font-semibold text-xs uppercase tracking-wider">
                        <tr>
                            <th className="p-4 pl-6">Car</th>
                            <th className="p-4 max-md:hidden">Category</th>
                            <th className="p-4">Daily Rate</th>
                            <th className="p-4 max-md:hidden">Status</th>
                            <th className="p-4 pr-6 text-right">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                        {cars.map((car, index) => (
                            <tr key={index} className="hover:bg-slate-50/50 transition-colors duration-150">
                                <td className="p-4 pl-6 flex items-center gap-3.5">
                                    <div className="size-12 rounded-xl overflow-hidden border border-slate-100 shrink-0 bg-slate-50">
                                        <img
                                            src={car.image}
                                            alt={`${car.brand} ${car.model}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-900 tracking-tight">
                                            {car.brand} {car.model}
                                        </p>
                                        <p className="text-xs text-slate-400 font-medium mt-0.5 max-md:hidden">
                                            {car.seating_capacity} seats • {car.transmission}
                                        </p>
                                    </div>
                                </td>

                                <td className="p-4 font-medium text-slate-700 max-md:hidden">
                                        <span className="px-2.5 py-1 bg-slate-100/70 border border-slate-200/50 rounded-md text-xs font-semibold text-slate-600">
                                            {car.category}
                                        </span>
                                </td>

                                <td className="p-4 font-semibold text-slate-900">
                                    {currency}{car.pricePerDay} <span className="text-xs font-normal text-slate-400">/ day</span>
                                </td>

                                <td className="p-4 max-md:hidden">
                                        <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md border ${
                                            car.isAvaliable
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100/60'
                                                : 'bg-rose-50 text-rose-700 border-rose-100/60'
                                        }`}>
                                            {car.isAvaliable ? 'Available' : 'Unavailable'}
                                        </span>
                                </td>

                                <td className="p-4 pr-6">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <button
                                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors duration-200 cursor-pointer"
                                            title={car.isAvaliable ? "Hide vehicle" : "Show vehicle"}
                                        >
                                            {car.isAvaliable ? (
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            ) : (
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.018 10.018 0 014.122-.887c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l18 18" />
                                                </svg>
                                            )}
                                        </button>

                                        <button
                                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors duration-200 cursor-pointer"
                                            title="Edit car"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </button>

                                        <button
                                            className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors duration-200 cursor-pointer"
                                            title="Delete car"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default ManageCars;