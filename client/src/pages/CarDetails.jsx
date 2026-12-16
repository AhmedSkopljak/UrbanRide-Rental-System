import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Loader from '../components/Loader.jsx';
import { useAppContext } from '../context/AppContext.jsx';
import CarInfoSection from '../components/car-details/CarInfoSection.jsx';
import BookingSidebar from '../components/car-details/BookingSidebar.jsx';
import CarReviewsSection from '../components/car-details/CarReviewsSection.jsx';

function CarDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { cars, fetchCars } = useAppContext();
    const [car, setCar] = useState(null);

    useEffect(() => {
        const foundCar = cars.find((c) => String(c.id ?? c._id) === String(id));
        if (foundCar) {
            setCar(foundCar);
        } else if (cars.length === 0) {
            fetchCars();
        }
    }, [id, cars, fetchCars]);

    if (!car) return <Loader />;

    return (
        <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-8 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-14 items-start">
                <div className="lg:col-span-2 space-y-10">
                    <div className="relative">
                        <button
                            onClick={() => navigate('/cars')}
                            className="group absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 backdrop-blur-md border border-white/60 text-slate-900 hover:bg-white shadow-sm transition-all duration-200 cursor-pointer text-xs font-semibold"
                        >
                            <svg
                                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2.2}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                            All Cars
                        </button>

                        <CarInfoSection car={car} />
                    </div>

                    <CarReviewsSection carId={car.id ?? id} />
                </div>

                <BookingSidebar car={car} carId={car.id ?? id} />
            </div>
        </div>
    );
}

export default CarDetails;