import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { assets } from '../assets/assets.js';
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
    }, [id, cars]);

    if (!car) return <Loader />;

    return (
        <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-12 mt-8 max-w-7xl mx-auto">
            <button
                onClick={() => navigate('/cars')}
                className="group flex items-center gap-2 mb-8 text-slate-500 hover:text-slate-800 transition-colors duration-200 cursor-pointer font-medium text-sm"
            >
                <img
                    src={assets.arrow_icon}
                    alt="arrow"
                    className="rotate-180 opacity-60 transition-transform duration-300 group-hover:-translate-x-1"
                />
                Back to all cars
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-14 items-start">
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