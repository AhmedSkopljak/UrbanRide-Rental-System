import React from 'react';
import Title from "./Title.jsx";
import CarCard from "./CarCard.jsx";
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext.jsx';

function FeaturedSection() {
    const navigate = useNavigate();
    const { cars } = useAppContext();

    const handleExploreAll = () => {
        navigate("/cars");
        window.scrollTo(0, 0);
    };

    return (
        <section className="max-w-7xl mx-auto py-20 sm:py-24 px-4 sm:px-6 md:px-12 lg:px-16">
            <div className="text-center">
                <Title
                    title="Featured Vehicles"
                    subTitle="Our best models, ready for your next adventure"
                />
            </div>

            {cars.length === 0 ? (
                <p className="mt-14 text-center text-sm text-slate-400 font-medium">
                    No available vehicles at the moment. Check back soon!
                </p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mt-12 sm:mt-16">
                    {cars.slice(0, 6).map((car) => (
                        <div key={car.id ?? car._id}>
                            <CarCard car={car} />
                        </div>
                    ))}
                </div>
            )}

            {cars.length > 0 && (
                <div className="mt-12 flex justify-center">
                    <button
                        type="button"
                        onClick={handleExploreAll}
                        className="group inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors duration-200 cursor-pointer"
                    >
                        <span className="relative">
                            Explore all {cars.length} vehicles
                            <span className="absolute left-0 -bottom-0.5 w-full h-px bg-slate-300 group-hover:bg-slate-900 transition-colors duration-200" />
                        </span>
                        <svg
                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="1.8"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                        </svg>
                    </button>
                </div>
            )}
        </section>
    );
}

export default FeaturedSection;