import React, { useEffect, useMemo, useState } from 'react';
import Title from "../components/Title.jsx";
import CarCard from "../components/CarCard.jsx";
import Pagination from "../components/Pagination.jsx";
import CarsSearchBar from "../components/cars/CarsSearchBar.jsx";
import CarsFilterPanel from "../components/cars/CarsFilterPanel.jsx";
import CarsToolbar from "../components/cars/CarsToolbar.jsx";
import { useSearchParams } from "react-router-dom";
import { useAppContext } from "../context/AppContext.jsx";
import { getCarPricing } from "../utils/pricing.js";
import { toast } from "react-hot-toast";

const ITEMS_PER_PAGE = 9;

const INITIAL_FILTERS = {
    location: '',
    brand: '',
    category: '',
    fuel: '',
    transmission: '',
    minSeats: '',
    minPrice: null,
    maxPrice: null,
    onlyDiscounted: false,
    sortBy: 'default',
};

function Cars() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { cars, axios, currency } = useAppContext();

    const pickupLocation = searchParams.get('pickupLocation');
    const pickupDate = searchParams.get('pickupDate');
    const returnDate = searchParams.get('returnDate');
    const urlSearch = searchParams.get('search') || '';
    const isSearchMode = Boolean(pickupLocation && pickupDate && returnDate);

    const [input, setInput] = useState(urlSearch);
    const [baseCars, setBaseCars] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);

    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState(INITIAL_FILTERS);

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

    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({ ...prev, [field]: value }));
    };

    const handlePriceRangeChange = (nextMin, nextMax) => {
        setFilters((prev) => ({
            ...prev,
            minPrice: nextMin,
            maxPrice: nextMax,
        }));
    };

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
                setBaseCars(availableList);
                if (availableList.length === 0) {
                    toast("No cars available for selected dates and location.", { icon: "ℹ️" });
                }
            } else {
                toast.error(data.message || data.Message || "Failed to check availability");
                setBaseCars([]);
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || "Error checking availability");
            setBaseCars([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isSearchMode) {
            searchAvailability();
        } else {
            setBaseCars(cars);
        }
    }, [pickupLocation, pickupDate, returnDate, cars]);

    const priceBounds = useMemo(() => {
        if (!baseCars.length) return { min: 0, max: 500 };
        const prices = baseCars.map((c) => getCarPricing(c).effectiveDailyPrice);
        const min = Math.floor(Math.min(...prices));
        const max = Math.ceil(Math.max(...prices));
        return {
            min,
            max: max > min ? max : min + 50,
        };
    }, [baseCars]);

    const filterOptions = useMemo(() => {
        const locations = [...new Set(baseCars.map((c) => c.location).filter(Boolean))].sort();
        const brands = [...new Set(baseCars.map((c) => c.brand).filter(Boolean))].sort();
        const categories = [...new Set(baseCars.map((c) => c.category).filter(Boolean))].sort();
        const fuels = [...new Set(baseCars.map((c) => c.fuelType || c.fuel_type).filter(Boolean))].sort();
        const transmissions = [...new Set(baseCars.map((c) => c.transmission).filter(Boolean))].sort();
        const seats = [...new Set(baseCars.map((c) => Number(c.seatingCapacity ?? c.seating_capacity)).filter(Boolean))].sort((a, b) => a - b);

        return { locations, brands, categories, fuels, transmissions, seats };
    }, [baseCars]);

    const isPriceFiltered =
        (filters.minPrice !== null && filters.minPrice > priceBounds.min) ||
        (filters.maxPrice !== null && filters.maxPrice < priceBounds.max);

    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (filters.location && !isSearchMode) count++;
        if (filters.brand) count++;
        if (filters.category) count++;
        if (filters.fuel) count++;
        if (filters.transmission) count++;
        if (filters.minSeats) count++;
        if (isPriceFiltered) count++;
        if (filters.onlyDiscounted) count++;
        return count;
    }, [filters, isSearchMode, isPriceFiltered]);

    const resetAdvancedFilters = () => {
        setFilters(INITIAL_FILTERS);
    };

    const clearAll = () => {
        setSearchParams({});
        setInput('');
        resetAdvancedFilters();
    };

    const displayedCars = useMemo(() => {
        const activeMinPrice = filters.minPrice ?? priceBounds.min;
        const activeMaxPrice = filters.maxPrice ?? priceBounds.max;

        const filtered = baseCars.filter((car) => {
            const carFuel = (car.fuelType || car.fuel_type || '').toLowerCase();
            const carSeats = Number(car.seatingCapacity ?? car.seating_capacity ?? 0);
            const { effectiveDailyPrice, hasCarDiscount } = getCarPricing(car);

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

            if (!isSearchMode && filters.location && car.location !== filters.location) return false;
            if (filters.brand && car.brand !== filters.brand) return false;
            if (filters.category && car.category !== filters.category) return false;
            if (filters.fuel && carFuel !== filters.fuel.toLowerCase()) return false;
            if (filters.transmission && car.transmission !== filters.transmission) return false;
            if (filters.minSeats && carSeats < Number(filters.minSeats)) return false;
            if (effectiveDailyPrice < activeMinPrice || effectiveDailyPrice > activeMaxPrice) return false;
            if (filters.onlyDiscounted && !hasCarDiscount) return false;

            return true;
        });

        if (filters.sortBy === 'default') return filtered;

        return [...filtered].sort((a, b) => {
            const pricingA = getCarPricing(a);
            const pricingB = getCarPricing(b);

            switch (filters.sortBy) {
                case 'price-asc':
                    return pricingA.effectiveDailyPrice - pricingB.effectiveDailyPrice;
                case 'price-desc':
                    return pricingB.effectiveDailyPrice - pricingA.effectiveDailyPrice;
                case 'discount-desc':
                    return pricingB.discountPercentage - pricingA.discountPercentage;
                case 'rating-desc': {
                    const ratingA = Number(a.averageRating ?? a.AverageRating ?? 0);
                    const ratingB = Number(b.averageRating ?? b.AverageRating ?? 0);
                    return ratingB - ratingA;
                }
                case 'year-desc':
                    return Number(b.year ?? 0) - Number(a.year ?? 0);
                case 'year-asc':
                    return Number(a.year ?? 0) - Number(b.year ?? 0);
                case 'seats-desc':
                    return Number(b.seatingCapacity ?? b.seating_capacity ?? 0) -
                        Number(a.seatingCapacity ?? a.seating_capacity ?? 0);
                default:
                    return 0;
            }
        });
    }, [baseCars, input, filters, isSearchMode, priceBounds]);

    useEffect(() => {
        setCurrentPage(1);
    }, [baseCars, input, filters]);

    const paginatedCars = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return displayedCars.slice(start, start + ITEMS_PER_PAGE);
    }, [displayedCars, currentPage]);

    const hasAnyFilterOrSearch = Boolean(
        isSearchMode || activeFilterCount > 0 || input.trim() || filters.sortBy !== 'default'
    );

    return (
        <div className="bg-white min-h-screen">
            {/* Top Header */}
            <div className="flex flex-col items-center pt-16 sm:pt-20 pb-20 sm:pb-24 bg-slate-50/70 border-b border-slate-100 px-4 sm:px-6 md:px-16 lg:px-24 text-center">
                <Title
                    title={"Available Cars"}
                    subTitle={"Browse our selection of premium vehicles available for your next adventure"}
                />
            </div>

            {/* Search bar + Filter Panel */}
            <div className="px-4 sm:px-6 md:px-16 lg:px-24 xl:px-32 max-w-7xl mx-auto -mt-6">
                <CarsSearchBar
                    input={input}
                    onInputChange={handleSearchInputChange}
                    showFilters={showFilters}
                    onToggleFilters={() => setShowFilters((prev) => !prev)}
                    activeFilterCount={activeFilterCount}
                />

                {showFilters && (
                    <CarsFilterPanel
                        filters={{
                            ...filters,
                            location: isSearchMode ? (pickupLocation || '') : filters.location
                        }}
                        onFilterChange={handleFilterChange}
                        onPriceRangeChange={handlePriceRangeChange}
                        priceBounds={priceBounds}
                        filterOptions={filterOptions}
                        activeFilterCount={activeFilterCount}
                        onResetFilters={resetAdvancedFilters}
                        onClose={() => setShowFilters(false)}
                        matchingCount={displayedCars.length}
                        currency={currency}
                        isLocationLocked={isSearchMode}
                    />
                )}
            </div>

            {/* Vehicle list */}
            <div className="px-4 sm:px-6 md:px-16 lg:px-24 xl:px-32 py-10 sm:py-12 max-w-7xl mx-auto">
                <CarsToolbar
                    totalCount={displayedCars.length}
                    isSearchMode={isSearchMode}
                    pickupLocation={pickupLocation}
                    pickupDate={pickupDate}
                    returnDate={returnDate}
                    activeFilterCount={activeFilterCount}
                    hasAnyFilterOrSearch={hasAnyFilterOrSearch}
                    sortBy={filters.sortBy}
                    onSortChange={(val) => handleFilterChange('sortBy', val)}
                    onClearAll={clearAll}
                />

                {loading ? (
                    <div className="py-20 text-center text-sm text-slate-400 font-medium">
                        Checking available vehicles...
                    </div>
                ) : displayedCars.length === 0 ? (
                    <div className="py-16 px-4 text-center bg-slate-50/70 border border-slate-200/80 rounded-xl">
                        <p className="text-base font-semibold text-slate-800">No vehicles found</p>
                        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                            We couldn't find any cars matching your current filters or selected dates.
                        </p>
                        {hasAnyFilterOrSearch && (
                            <button
                                onClick={clearAll}
                                className="mt-5 px-5 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                            >
                                Show all available cars
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
                            {paginatedCars.map((car) => (
                                <CarCard key={car.id ?? car._id} car={car} />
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