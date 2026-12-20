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

    const featuredCars = Array.isArray(cars) ? cars.slice(0, 6) : [];

    return (
        <section className="max-w-7xl mx-auto py-16 md:py-20 px-4 sm:px-6 md:px-10 lg:px-16">
            {/* Centered Header */}
            <div className="text-center">
                <Title
                    title="Featured Vehicles"
                    subTitle="Our best models, ready for your next trip."
                />
            </div>

            {featuredCars.length === 0 ? (
                <div className="mt-10 py-12 px-6 bg-slate-50/70 border border-slate-200/80 rounded-xl text-center">
                    <p className="text-sm text-slate-500">
                        No available vehicles at the moment. Check back soon.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mt-10 sm:mt-12">
                    {featuredCars.map((car) => (
                        <CarCard key={car.id ?? car._id} car={car} />
                    ))}
                </div>
            )}

            {/* Clean Primary View All Action */}
            {cars.length > 0 && (
                <div className="mt-10 flex justify-center">
                    <button
                        type="button"
                        onClick={handleExploreAll}
                        className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary/10 hover:bg-primary text-primary hover:text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                        <span>View all {cars.length} vehicles</span>
                        <svg
                            className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2.2"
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