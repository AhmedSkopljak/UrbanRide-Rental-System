import React, { useState } from 'react';
import Title from "../components/Title.jsx";
import {assets, dummyCarData} from "../assets/assets.js";
import CarCard from "../components/CarCard.jsx";

function Cars() {
    const [input, setInput] = useState('');

    return (
        <div className="bg-white min-h-screen">
            <div className="flex flex-col items-center pt-20 pb-24 bg-slate-50/50 border-b border-slate-100 px-6 md:px-16 lg:px-24 text-center">
                <Title
                    title={"Available Cars"}
                    subTitle={"Browse our selection of premium vehicles available for your next adventure"}
                />
            </div>

            <div className="flex justify-center px-6 -mt-7">
                <div className="flex items-center bg-white border border-slate-100 focus-within:border-indigo-500/30 focus-within:ring-4 focus-within:ring-indigo-500/5 px-5 max-w-xl w-full h-14 rounded-full shadow-md shadow-slate-100/80 transition-all duration-300">
                    <img
                        src={assets.search_icon}
                        alt="search"
                        className="w-4.5 h-4.5 mr-3.5 opacity-40"
                    />

                    <input
                        onChange={(e) => setInput(e.target.value)}
                        value={input}
                        type="text"
                        placeholder="Search by make, model or features..."
                        className="w-full h-full outline-none text-slate-700 placeholder-slate-400 font-medium text-sm"
                    />

                    <div className="h-5 w-[1px] bg-slate-200 mx-2"></div>

                    <button className="p-1.5 hover:bg-slate-50 rounded-full transition-colors duration-200 cursor-pointer">
                        <img
                            src={assets.filter_icon}
                            alt="filter"
                            className="w-4.5 h-4.5 opacity-60 hover:opacity-90 transition-opacity"
                        />
                    </button>
                </div>
            </div>

            <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-12 max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
                    <p className="text-sm text-slate-500 font-medium">
                        Showing <span className="text-slate-900 font-semibold">{dummyCarData.length}</span> cars
                    </p>
                    <span className="text-xs text-indigo-600 font-semibold bg-indigo-50/60 px-2.5 py-1 rounded-md">
                        All Models
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {dummyCarData.map((car, index) => (
                        <div
                            key={index}
                            className="transform hover:-translate-y-1.5 transition-all duration-300 ease-out"
                        >
                            <CarCard car={car} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Cars;