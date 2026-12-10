import React, { useEffect, useMemo, useState } from 'react';
import Title from "../components/Title.jsx";
import { assets } from "../assets/assets.js";
import CarCard from "../components/CarCard.jsx";
import Pagination from "../components/Pagination.jsx";
import { useSearchParams } from "react-router-dom";
import { useAppContext } from "../context/AppContext.jsx";
import { toast } from "react-hot-toast";

const ITEMS_PER_PAGE = 9;

function Cars() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { cars, axios, currency } = useAppContext();

    const pickupLocation = searchParams.get('pickupLocation');
    const pickupDate = searchParams.get('pickupDate');
    const returnDate = searchParams.get('returnDate');
    const urlSearch = searchParams.get('search') || '';
    const isSearchMode = Boolean(pickupLocation && pickupDate && returnDate);

    const [input, setInput] = useState(urlSearch);
    const [filteredCars, setFilteredCars] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);

    // State za prošireni filter panel
    const [showFilters, setShowFilters] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedFuel, setSelectedFuel] = useState('');
    const [selectedTransmission, setSelectedTransmission] = useState('');
    const [minSeats, setMinSeats] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    // Sinhronizuj tekstualnu pretragu ako dođe iz Navbar-a
    useEffect(() => {
        setInput(urlSearch);
    }, [urlSearch]);

    const handleSearchInputChange = (value) => {
        setInput(value);
        if (searchParams.has('search')) {
            const nextParams = new URLSearchParams(searchParams);
            if (value.trim()) {
                nextParams.set('search', value);
            } else {
                nextParams.delete('search');
            }
            setSearchParams(nextParams, { replace: true });
        }
    };

    // 1. Dohvati vozila po dostupnosti ako postoje query parametri iz Hero pretrage
    const searchAvailability = async () => {
        try {
            setLoading(true);
            const { data } = await axios.post('/api/Reservation/check-availability', {
                location: pickupLocation,
                pickupDate,
                returnDate
            });

            if (data.success || data.Success) {
                const availableList = data.cars || data.Cars || [];
                setFilteredCars(availableList);
                if (availableList.length === 0) {
                    toast("No cars available for selected dates and location.", { icon: "ℹ️" });
                }
            } else {
                toast.error(data.message || data.Message || "Failed to check availability");
                setFilteredCars([]);
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || "Error checking availability");
            setFilteredCars([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isSearchMode) {
            searchAvailability();
        } else {
            setFilteredCars(cars);
        }
    }, [pickupLocation, pickupDate, returnDate, cars]);

    // Dinamičke opcije iz trenutno učitanih vozila
    const filterOptions = useMemo(() => {
        const brands = [...new Set(filteredCars.map(c => c.brand).filter(Boolean))].sort();
        const categories = [...new Set(filteredCars.map(c => c.category).filter(Boolean))].sort();
        const fuels = [...new Set(filteredCars.map(c => c.fuelType || c.fuel_type).filter(Boolean))].sort();
        const transmissions = [...new Set(filteredCars.map(c => c.transmission).filter(Boolean))].sort();
        const seats = [...new Set(filteredCars.map(c => Number(c.seatingCapacity ?? c.seating_capacity)).filter(Boolean))].sort((a, b) => a - b);

        return { brands, categories, fuels, transmissions, seats };
    }, [filteredCars]);

    const activeFilterCount = [
        selectedBrand,
        selectedCategory,
        selectedFuel,
        selectedTransmission,
        minSeats,
        maxPrice
    ].filter(Boolean).length;

    const resetAdvancedFilters = () => {
        setSelectedBrand('');
        setSelectedCategory('');
        setSelectedFuel('');
        setSelectedTransmission('');
        setMinSeats('');
        setMaxPrice('');
    };

    const clearAll = () => {
        setSearchParams({});
        setInput('');
        resetAdvancedFilters();
    };

    // 2. Kombinovani tekstualni + napredni filter
    const displayedCars = useMemo(() => {
        return filteredCars.filter((car) => {
            const carFuel = (car.fuelType || car.fuel_type || '').toLowerCase();
            const carSeats = Number(car.seatingCapacity ?? car.seating_capacity ?? 0);
            const carPrice = Number(car.pricePerDay ?? 0);

            if (input.trim()) {
                const query = input.toLowerCase().trim();
                const matchesText =
                    car.brand?.toLowerCase().includes(query) ||
                    car.model?.toLowerCase().includes(query) ||
                    car.category?.toLowerCase().includes(query) ||
                    car.location?.toLowerCase().includes(query) ||
                    car.transmission?.toLowerCase().includes(query) ||
                    carFuel.includes(query);

                if (!matchesText) return false;
            }

            if (selectedBrand && car.brand !== selectedBrand) return false;
            if (selectedCategory && car.category !== selectedCategory) return false;
            if (selectedFuel && carFuel !== selectedFuel.toLowerCase()) return false;
            if (selectedTransmission && car.transmission !== selectedTransmission) return false;
            if (minSeats && carSeats < Number(minSeats)) return false;
            if (maxPrice && carPrice > Number(maxPrice)) return false;

            return true;
        });
    }, [filteredCars, input, selectedBrand, selectedCategory, selectedFuel, selectedTransmission, minSeats, maxPrice]);

    // Resetuj na 1. stranicu kad se promijene filteri ili pretraga
    useEffect(() => {
        setCurrentPage(1);
    }, [filteredCars, input, selectedBrand, selectedCategory, selectedFuel, selectedTransmission, minSeats, maxPrice]);

    // Vozila za trenutnu stranicu
    const paginatedCars = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return displayedCars.slice(start, start + ITEMS_PER_PAGE);
    }, [displayedCars, currentPage]);

    return (
        <div className="bg-white min-h-screen">
            {/* Gornji Header */}
            <div className="flex flex-col items-center pt-16 sm:pt-20 pb-20 sm:pb-24 bg-gradient-to-b from-slate-50 to-slate-50/40 border-b border-slate-100 px-4 sm:px-6 md:px-16 lg:px-24 text-center">
                <Title
                    title={"Available Cars"}
                    subTitle={"Browse our selection of premium vehicles available for your next adventure"}
                />
            </div>

            {/* Search bar + Prošireni Filter Panel */}
            <div className="px-4 sm:px-6 md:px-16 lg:px-24 xl:px-32 max-w-7xl mx-auto -mt-7">
                <div className="max-w-2xl mx-auto">
                    <div className="flex items-center bg-white border border-slate-200/80 focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/10 pl-4 sm:pl-5 pr-2 h-14 rounded-2xl sm:rounded-full shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition-all duration-200">
                        <img
                            src={assets.search_icon}
                            alt="search"
                            className="w-4 h-4 mr-3 opacity-40 shrink-0"
                        />

                        <input
                            onChange={(e) => handleSearchInputChange(e.target.value)}
                            value={input}
                            type="text"
                            placeholder="Search by brand, model, city, or fuel..."
                            className="w-full h-full outline-none text-slate-800 placeholder-slate-400 font-medium text-sm bg-transparent min-w-0"
                        />

                        {input && (
                            <button
                                type="button"
                                onClick={() => handleSearchInputChange('')}
                                aria-label="Clear search"
                                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}

                        <div className="h-6 w-px bg-slate-200/80 mx-2 shrink-0"></div>

                        {/* Moderno Filter Dugme */}
                        <button
                            type="button"
                            onClick={() => setShowFilters(prev => !prev)}
                            className={`inline-flex items-center gap-2 px-3.5 sm:px-4 h-10 rounded-xl sm:rounded-full text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer shrink-0 ${
                                showFilters || activeFilterCount > 0
                                    ? 'bg-primary text-white shadow-sm shadow-primary/25 hover:bg-primary-dull'
                                    : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/70'
                            }`}
                        >
                            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h18m-15 7.5h12m-9 7.5h6" />
                            </svg>
                            <span>Filters</span>
                            {activeFilterCount > 0 && (
                                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-white text-primary text-[11px] font-extrabold rounded-full">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* Profesionalni Filter Panel */}
                {showFilters && (
                    <div className="mt-4 bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.08)] overflow-hidden transition-all duration-200">
                        {/* Panel Header */}
                        <div className="flex items-center justify-between px-5 sm:px-7 py-4 bg-slate-50/70 border-b border-slate-100">
                            <div className="flex items-center gap-2.5">
                                <span className="flex items-center justify-center size-7 rounded-lg bg-primary/10 text-primary">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                                    </svg>
                                </span>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 leading-none">
                                        Refine Your Search
                                    </h3>
                                    <p className="text-[11px] text-slate-400 font-medium mt-1 hidden sm:block">
                                        Filter available fleet by specifications and daily budget
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {activeFilterCount > 0 && (
                                    <button
                                        type="button"
                                        onClick={resetAdvancedFilters}
                                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                    >
                                        Clear all ({activeFilterCount})
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setShowFilters(false)}
                                    aria-label="Close filters"
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Filter Polja */}
                        <div className="p-5 sm:p-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                            {/* Brand */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Brand / Make
                                </label>
                                <div className="relative">
                                    <select
                                        value={selectedBrand}
                                        onChange={(e) => setSelectedBrand(e.target.value)}
                                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all cursor-pointer"
                                    >
                                        <option value="">All Brands</option>
                                        {filterOptions.brands.map(brand => (
                                            <option key={brand} value={brand}>{brand}</option>
                                        ))}
                                    </select>
                                    <svg className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>

                            {/* Category */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Vehicle Category
                                </label>
                                <div className="relative">
                                    <select
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all cursor-pointer"
                                    >
                                        <option value="">All Categories</option>
                                        {filterOptions.categories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                    <svg className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>

                            {/* Fuel Type */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Fuel Type
                                </label>
                                <div className="relative">
                                    <select
                                        value={selectedFuel}
                                        onChange={(e) => setSelectedFuel(e.target.value)}
                                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all cursor-pointer"
                                    >
                                        <option value="">Any Fuel Type</option>
                                        {filterOptions.fuels.map(fuel => (
                                            <option key={fuel} value={fuel}>{fuel}</option>
                                        ))}
                                    </select>
                                    <svg className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>

                            {/* Transmission */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Transmission
                                </label>
                                <div className="relative">
                                    <select
                                        value={selectedTransmission}
                                        onChange={(e) => setSelectedTransmission(e.target.value)}
                                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all cursor-pointer"
                                    >
                                        <option value="">Any Transmission</option>
                                        {filterOptions.transmissions.map(tr => (
                                            <option key={tr} value={tr}>{tr}</option>
                                        ))}
                                    </select>
                                    <svg className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>

                            {/* Minimum Seats */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Seating Capacity
                                </label>
                                <div className="relative">
                                    <select
                                        value={minSeats}
                                        onChange={(e) => setMinSeats(e.target.value)}
                                        className="w-full appearance-none pl-3.5 pr-9 py-2.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all cursor-pointer"
                                    >
                                        <option value="">Any Capacity</option>
                                        {filterOptions.seats.map(seatCount => (
                                            <option key={seatCount} value={seatCount}>
                                                {seatCount}+ Seats
                                            </option>
                                        ))}
                                    </select>
                                    <svg className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>

                            {/* Max Price Per Day */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Max Daily Rate
                                </label>
                                <div className="relative flex items-center">
                                    <span className="absolute left-3.5 text-xs font-bold text-slate-400 pointer-events-none">
                                        {currency}
                                    </span>
                                    <input
                                        type="number"
                                        min="1"
                                        placeholder="No limit"
                                        value={maxPrice}
                                        onChange={(e) => setMaxPrice(e.target.value)}
                                        className="w-full pl-8 pr-3.5 py-2.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Panel Footer */}
                        <div className="flex items-center justify-between px-5 sm:px-7 py-3.5 bg-slate-50/70 border-t border-slate-100">
                            <p className="text-xs text-slate-500 font-medium">
                                <span className="font-bold text-slate-900">{displayedCars.length}</span> matching {displayedCars.length === 1 ? 'vehicle' : 'vehicles'}
                            </p>
                            <button
                                type="button"
                                onClick={() => setShowFilters(false)}
                                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                            >
                                Apply & Close
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Lista vozila */}
            <div className="px-4 sm:px-6 md:px-16 lg:px-24 xl:px-32 py-10 sm:py-12 max-w-7xl mx-auto">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-8 border-b border-slate-100 pb-4">
                    <p className="text-sm text-slate-500 font-medium">
                        Showing <span className="text-slate-900 font-bold">{displayedCars.length}</span> {displayedCars.length === 1 ? 'vehicle' : 'vehicles'}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                        {isSearchMode && (
                            <span className="inline-flex items-center gap-1.5 text-xs text-primary font-semibold bg-primary/10 border border-primary/15 px-3 py-1 rounded-lg">
                                <span>{pickupLocation}</span>
                                <span className="opacity-50">•</span>
                                <span>{pickupDate} → {returnDate}</span>
                            </span>
                        )}

                        {activeFilterCount > 0 && (
                            <span className="text-xs text-slate-700 font-semibold bg-slate-100 border border-slate-200/60 px-2.5 py-1 rounded-lg">
                                {activeFilterCount} {activeFilterCount === 1 ? 'filter' : 'filters'} active
                            </span>
                        )}

                        {(isSearchMode || activeFilterCount > 0 || input) ? (
                            <button
                                onClick={clearAll}
                                className="text-xs text-rose-600 hover:text-rose-700 font-semibold bg-rose-50 hover:bg-rose-100/80 px-3 py-1 rounded-lg transition-colors cursor-pointer"
                            >
                                Reset All
                            </button>
                        ) : (
                            <span className="text-xs text-slate-600 font-semibold bg-slate-100 px-3 py-1 rounded-lg">
                                All Models
                            </span>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div className="py-20 text-center text-sm text-slate-400 font-medium">
                        Checking available vehicles...
                    </div>
                ) : displayedCars.length === 0 ? (
                    <div className="py-20 px-4 text-center bg-slate-50/60 border border-slate-100 rounded-3xl">
                        <p className="text-base font-semibold text-slate-800">No vehicles found</p>
                        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                            We couldn't find any cars matching your current filters or selected dates.
                        </p>
                        {(isSearchMode || input || activeFilterCount > 0) && (
                            <button
                                onClick={clearAll}
                                className="mt-5 px-5 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
                            >
                                Show all available cars
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                            {paginatedCars.map((car) => (
                                <div key={car.id ?? car._id}>
                                    <CarCard car={car} />
                                </div>
                            ))}
                        </div>

                        <Pagination
                            currentPage={currentPage}
                            totalItems={displayedCars.length}
                            itemsPerPage={ITEMS_PER_PAGE}
                            onPageChange={setCurrentPage}
                        />
                    </>
                )}
            </div>
        </div>
    );
}

export default Cars;