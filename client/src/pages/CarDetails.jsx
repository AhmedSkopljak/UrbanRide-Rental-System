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
        <div className="px-4 sm:px-6 md:px-16 lg:px-24 xl:px-32 py-8 max-w-7xl mx-auto">
            {/* Clean Back Link above the grid */}
            <button
                type="button"
                onClick={() => navigate('/cars')}
                className="group mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-primary transition-colors cursor-pointer"
            >
                <svg
                    className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.2}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                Back to all cars
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-2 space-y-10">
                    <CarInfoSection car={car} />
                    <CarReviewsSection carId={car.id ?? id} />
                </div>

                <BookingSidebar car={car} carId={car.id ?? id} />
            </div>
        </div>
    );
}

export default CarDetails;