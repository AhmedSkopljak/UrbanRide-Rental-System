import React, { useEffect, useState } from 'react';
import {
    BRAND_LIST,
    CAR_BRANDS_MODELS,
    CATEGORY_OPTIONS,
    FUEL_OPTIONS,
    LOCATION_OPTIONS,
    SEATING_OPTIONS,
    TRANSMISSION_OPTIONS
} from "../components/constants/CarOptions.jsx";

function CarFormFields({ car, onChange, errors = {}, currency = "$", compact = false }) {
    const [isCustomBrand, setIsCustomBrand] = useState(false);
    const [isCustomModel, setIsCustomModel] = useState(false);

    // Automatically detect if the existing brand/model is outside the predefined list (e.g., in the Edit modal)
    useEffect(() => {
        if (!car.brand) {
            setIsCustomBrand(false);
            setIsCustomModel(false);
            return;
        }
        const brandInList = BRAND_LIST.includes(car.brand);
        setIsCustomBrand(!brandInList);

        if (!car.model) {
            setIsCustomModel(!brandInList);
        } else {
            const modelsForBrand = brandInList ? CAR_BRANDS_MODELS[car.brand] : [];
            setIsCustomModel(!brandInList || !modelsForBrand.includes(car.model));
        }
    }, [car.id]);

    const handleBrandSelect = (value) => {
        if (value === '__OTHER__') {
            setIsCustomBrand(true);
            setIsCustomModel(true);
            onChange('brand', '');
            onChange('model', '');
        } else {
            setIsCustomBrand(false);
            setIsCustomModel(false);
            onChange('brand', value);
            onChange('model', '');
        }
    };

    const handleModelSelect = (value) => {
        if (value === '__OTHER__') {
            setIsCustomModel(true);
            onChange('model', '');
        } else {
            setIsCustomModel(false);
            onChange('model', value);
        }
    };

    const getInputClass = (fieldError, isSelect = false) =>
        `w-full ${compact ? 'px-3.5 py-2' : 'px-4 py-2.5'} rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none transition-all duration-200 border ${
            isSelect ? 'cursor-pointer ' : ''
        }${
            fieldError
                ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                : 'border-slate-200 bg-slate-50/30 focus:border-slate-400'
        }`;

    const availableModels = !isCustomBrand && car.brand ? (CAR_BRANDS_MODELS[car.brand] || []) : [];
    const gridGap = compact ? 'gap-4' : 'gap-5';

    const basePrice = Number(car.pricePerDay || 0);
    const discountPct = Number(car.discountPercentage || 0);
    const hasValidDiscount = discountPct > 0 && discountPct <= 90 && basePrice > 0;
    const promoDailyPrice = hasValidDiscount
        ? ((basePrice * (100 - discountPct)) / 100).toFixed(2)
        : null;

    return (
        <div className={compact ? 'space-y-4' : 'space-y-6'}>
            {/* Dependent Brand & Model Picklist */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridGap}`}>
                {/* Brand */}
                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Brand</label>
                        {isCustomBrand && (
                            <button
                                type="button"
                                onClick={() => handleBrandSelect('')}
                                className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                            >
                                Back to list
                            </button>
                        )}
                    </div>

                    {isCustomBrand ? (
                        <input
                            type="text"
                            placeholder="Enter custom brand..."
                            className={getInputClass(errors.brand)}
                            value={car.brand}
                            onChange={e => onChange('brand', e.target.value)}
                        />
                    ) : (
                        <select
                            value={car.brand}
                            onChange={e => handleBrandSelect(e.target.value)}
                            className={getInputClass(errors.brand, true)}
                        >
                            <option value="">Select Brand</option>
                            {BRAND_LIST.map((brand) => (
                                <option key={brand} value={brand}>{brand}</option>
                            ))}
                            <option value="__OTHER__">+ Other (Custom brand)</option>
                        </select>
                    )}
                    {errors.brand && <p className="text-xs text-rose-500 font-medium">{errors.brand}</p>}
                </div>

                {/* Model */}
                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Model</label>
                        {isCustomModel && !isCustomBrand && (
                            <button
                                type="button"
                                onClick={() => handleModelSelect('')}
                                className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                            >
                                Back to list
                            </button>
                        )}
                    </div>

                    {isCustomModel ? (
                        <input
                            type="text"
                            placeholder="Enter custom model..."
                            className={getInputClass(errors.model)}
                            value={car.model}
                            onChange={e => onChange('model', e.target.value)}
                        />
                    ) : (
                        <select
                            value={car.model}
                            disabled={!car.brand}
                            onChange={e => handleModelSelect(e.target.value)}
                            className={`${getInputClass(errors.model, true)} disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            <option value="">
                                {car.brand ? `Select ${car.brand} Model` : "Select a brand first"}
                            </option>
                            {availableModels.map((model) => (
                                <option key={model} value={model}>{model}</option>
                            ))}
                            {car.brand && (
                                <option value="__OTHER__">+ Other (Custom model)</option>
                            )}
                        </select>
                    )}
                    {errors.model && <p className="text-xs text-rose-500 font-medium">{errors.model}</p>}
                </div>
            </div>

            {/* Year, Daily Price, Discount & Category */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 ${gridGap}`}>
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Year</label>
                    <input
                        type="number"
                        placeholder="2026"
                        className={getInputClass(errors.year)}
                        value={car.year}
                        onChange={e => onChange('year', e.target.value)}
                    />
                    {errors.year && <p className="text-xs text-rose-500 font-medium">{errors.year}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Daily Price ({currency})</label>
                    <input
                        type="number"
                        placeholder="199"
                        className={getInputClass(errors.pricePerDay)}
                        value={car.pricePerDay}
                        onChange={e => onChange('pricePerDay', e.target.value)}
                    />
                    {errors.pricePerDay && <p className="text-xs text-rose-500 font-medium">{errors.pricePerDay}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Discount (%) <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                        type="number"
                        min="0"
                        max="90"
                        placeholder="0"
                        className={getInputClass(errors.discountPercentage)}
                        value={car.discountPercentage ?? 0}
                        onChange={e => onChange('discountPercentage', e.target.value)}
                    />
                    {promoDailyPrice && (
                        <p className="text-[11px] font-semibold text-emerald-600">
                            Promo rate: {currency}{promoDailyPrice} / day
                        </p>
                    )}
                    {errors.discountPercentage && <p className="text-xs text-rose-500 font-medium">{errors.discountPercentage}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Category</label>
                    <select
                        value={car.category}
                        onChange={e => onChange('category', e.target.value)}
                        className={getInputClass(errors.category, true)}
                    >
                        <option value="">Select a Category</option>
                        {!CATEGORY_OPTIONS.includes(car.category) && car.category && (
                            <option value={car.category}>{car.category}</option>
                        )}
                        {CATEGORY_OPTIONS.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                    {errors.category && <p className="text-xs text-rose-500 font-medium">{errors.category}</p>}
                </div>
            </div>

            {/* Transmission, Fuel Type & Seating Capacity */}
            <div className={`grid grid-cols-1 sm:grid-cols-3 ${gridGap}`}>
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Transmission</label>
                    <select
                        value={car.transmission}
                        onChange={e => onChange('transmission', e.target.value)}
                        className={getInputClass(errors.transmission, true)}
                    >
                        <option value="">Select Transmission</option>
                        {TRANSMISSION_OPTIONS.map((tr) => (
                            <option key={tr} value={tr}>{tr}</option>
                        ))}
                    </select>
                    {errors.transmission && <p className="text-xs text-rose-500 font-medium">{errors.transmission}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Fuel Type</label>
                    <select
                        value={car.fuelType}
                        onChange={e => onChange('fuelType', e.target.value)}
                        className={getInputClass(errors.fuelType, true)}
                    >
                        <option value="">Select Fuel Type</option>
                        {FUEL_OPTIONS.map((fuel) => (
                            <option key={fuel} value={fuel}>{fuel}</option>
                        ))}
                    </select>
                    {errors.fuelType && <p className="text-xs text-rose-500 font-medium">{errors.fuelType}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Seating Capacity</label>
                    <select
                        value={car.seatingCapacity}
                        onChange={e => onChange('seatingCapacity', e.target.value)}
                        className={getInputClass(errors.seatingCapacity, true)}
                    >
                        <option value="">Select Seats</option>
                        {!SEATING_OPTIONS.includes(Number(car.seatingCapacity)) && car.seatingCapacity && (
                            <option value={car.seatingCapacity}>{car.seatingCapacity} Seats</option>
                        )}
                        {SEATING_OPTIONS.map((seats) => (
                            <option key={seats} value={seats}>
                                {seats} Seats
                            </option>
                        ))}
                    </select>
                    {errors.seatingCapacity && <p className="text-xs text-rose-500 font-medium">{errors.seatingCapacity}</p>}
                </div>
            </div>

            {/* Location */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Location</label>
                <select
                    value={car.location}
                    onChange={e => onChange('location', e.target.value)}
                    className={getInputClass(errors.location, true)}
                >
                    <option value="">Select Location</option>
                    {!LOCATION_OPTIONS.includes(car.location) && car.location && (
                        <option value={car.location}>{car.location}</option>
                    )}
                    {LOCATION_OPTIONS.map((city) => (
                        <option key={city} value={city}>{city}</option>
                    ))}
                </select>
                {errors.location && <p className="text-xs text-rose-500 font-medium">{errors.location}</p>}
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Description</label>
                <textarea
                    rows={compact ? 3 : 4}
                    placeholder="Add key features, condition, or special rental rules..."
                    className={`${getInputClass(errors.description)} resize-none`}
                    value={car.description}
                    onChange={e => onChange('description', e.target.value)}
                />
                {errors.description && <p className="text-xs text-rose-500 font-medium">{errors.description}</p>}
            </div>
        </div>
    );
}

export default CarFormFields;