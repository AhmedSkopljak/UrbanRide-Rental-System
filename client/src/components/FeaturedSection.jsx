import React from 'react';
import Title from "./Title.jsx";
import { assets } from '../assets/assets.js';
import CarCard from "./CarCard.jsx";
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext.jsx';

function FeaturedSection() {
    const navigate = useNavigate();
    const { cars } = useAppContext();

    return (
        <div className="flex flex-col items-center py-24 px-6 md:px-16 lg:px-24 xl:px-32">
            <div>
                <Title
                    title="Featured Vehicles"
                    subTitle="Our best models, ready for your next adventure"
                />
            </div>

            {cars.length === 0 ? (
                <p className="mt-14 text-sm text-slate-400 font-medium">
                    No available vehicles at the moment. Check back soon!
                </p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-18 w-full">
                    {cars.slice(0, 6).map((car) => (
                        <div key={car.id ?? car._id}>
                            <CarCard car={car} />
                        </div>
                    ))}
                </div>
            )}

            <button
                onClick={() => {
                    navigate("/cars");
                    window.scrollTo(0, 0);
                }}
                className="group flex items-center justify-center gap-2.5 px-8 py-3.5 border-2 border-gray-900/5 hover:border-primary/10 bg-white hover:bg-gray-50/50 text-gray-950 hover:text-primary rounded-xl hover:-translate-y-0.5 mt-12 sm:mt-16 mx-auto cursor-pointer transition-all duration-300 font-bold text-sm tracking-wide shadow-sm hover:shadow-lg hover:shadow-primary/5"
            >
                <span>Explore all cars</span>
                <img
                    src={assets.arrow_icon}
                    alt="arrow"
                    className="h-3 w-auto transition-transform duration-300 group-hover:translate-x-1"
                />
            </button>
        </div>
    );
}

export default FeaturedSection;