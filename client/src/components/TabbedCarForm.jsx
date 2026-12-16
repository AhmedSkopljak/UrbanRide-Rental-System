import React, { useEffect, useState } from 'react';
import {
    BRAND_LIST,
    CAR_BRANDS_MODELS,
    CATEGORY_OPTIONS,
    FUEL_OPTIONS,
    LOCATION_OPTIONS,
    SEATING_OPTIONS,
    TRANSMISSION_OPTIONS
} from "./constants/CarOptions.jsx";

export const FEATURE_OPTIONS = [
    'GPS Navigation',
    '360° Camera System',
    'Rear Parking Camera',
    'Apple CarPlay & Android Auto',
    'Bluetooth & USB',
    'Heated Seats',
    'Leather Interior',
    'Panoramic Sunroof',
    'Adaptive Cruise Control',
    'Keyless Entry & Start',
    'Premium Sound System',
    'All-Wheel Drive (AWD)',
    'Parking Sensors',
    'Full Insurance Coverage',
];

const GENERAL_FIELDS = ['image', 'brand', 'model', 'year', 'category', 'pricePerDay', 'discountPercentage'];
const SPECS_FIELDS = ['transmission', 'fuelType', 'seatingCapacity', 'location', 'description'];

function TabbedCarForm({
                           car,
                           onChange,
                           errors = {},
                           currency = "$",
                           activeTab,
                           setActiveTab,
                           imageSlot = null,
                       }) {
    const [isCustomBrand, setIsCustomBrand] = useState(false);
    const [isCustomModel, setIsCustomModel] = useState(false);
    const [customFeature, setCustomFeature] = useState('');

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
            const modelsForBrand = brandInList ? (CAR_BRANDS_MODELS[car.brand] || []) : [];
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

    const selectedFeatures = Array.isArray(car.features) ? car.features : [];
    const allFeatureOptions = [
        ...FEATURE_OPTIONS,
        ...selectedFeatures.filter((f) => !FEATURE_OPTIONS.includes(f))
    ];

    const toggleFeature = (feature) => {
        const exists = selectedFeatures.includes(feature);
        onChange(
            'features',
            exists ? selectedFeatures.filter((item) => item !== feature) : [...selectedFeatures, feature]
        );
    };

    const handleAddCustomFeature = () => {
        const trimmed = customFeature.trim().replace(/,/g, '');
        if (!trimmed) return;
        if (!selectedFeatures.some((f) => f.toLowerCase() === trimmed.toLowerCase())) {
            onChange('features', [...selectedFeatures, trimmed]);
        }
        setCustomFeature('');
    };

    const getInputClass = (fieldError, isSelect = false) =>
        `w-full px-3.5 sm:px-4 py-2.5 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none transition-all duration-150 border ${
            isSelect ? 'cursor-pointer ' : ''
        }${
            fieldError
                ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                : 'border-slate-200 bg-slate-50/40 focus:border-slate-400'
        }`;

    const availableModels = !isCustomBrand && car.brand ? (CAR_BRANDS_MODELS[car.brand] || []) : [];

    const basePrice = Number(car.pricePerDay || 0);
    const discountPct = Number(car.discountPercentage || 0);
    const promoDailyPrice = discountPct > 0 && discountPct <= 90 && basePrice > 0
        ? ((basePrice * (100 - discountPct)) / 100).toFixed(2)
        : null;

    const hasGeneralError = GENERAL_FIELDS.some((f) => Boolean(errors[f]));
    const hasSpecsError = SPECS_FIELDS.some((f) => Boolean(errors[f]));

    const tabs = [
        { id: 'general', label: 'General & Pricing', mobileLabel: 'General', hasError: hasGeneralError },
        { id: 'specs', label: 'Specs & Description', mobileLabel: 'Specs', hasError: hasSpecsError },
        { id: 'features', label: `Features (${selectedFeatures.length})`, mobileLabel: `Features (${selectedFeatures.length})`, hasError: false },
    ];

    return (
        <div className="space-y-5 sm:space-y-6">
            {/* Responsive Navigation Tabs */}
            <div className="grid grid-cols-3 gap-1 sm:gap-1.5 p-1 bg-slate-100/80 rounded-xl">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center justify-center gap-1.5 py-2.5 px-2 sm:px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            activeTab === tab.id
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <span className="sm:hidden">{tab.mobileLabel}</span>
                        <span className="hidden sm:inline">{tab.label}</span>
                        {tab.hasError && (
                            <span className="size-1.5 rounded-full bg-rose-500 shrink-0" title="Missing required fields" />
                        )}
                    </button>
                ))}
            </div>

            {/* TAB 1: GENERAL & PRICING */}
            {activeTab === 'general' && (
                <div className="space-y-5 sm:space-y-6">
                    {imageSlot}

                    {/* Brand & Model */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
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
                                    {BRAND_LIST.map((b) => (
                                        <option key={b} value={b}>{b}</option>
                                    ))}
                                    <option value="__OTHER__">+ Other (Custom brand)</option>
                                </select>
                            )}
                            {errors.brand && <p className="text-xs text-rose-500 font-medium">{errors.brand}</p>}
                        </div>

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
                                    {availableModels.map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                    {car.brand && <option value="__OTHER__">+ Other (Custom model)</option>}
                                </select>
                            )}
                            {errors.model && <p className="text-xs text-rose-500 font-medium">{errors.model}</p>}
                        </div>
                    </div>

                    {/* Year & Category */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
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
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Category</label>
                            <select
                                value={car.category}
                                onChange={e => onChange('category', e.target.value)}
                                className={getInputClass(errors.category, true)}
                            >
                                <option value="">Select Category</option>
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

                    {/* Price & Discount */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Daily Price ({currency})
                            </label>
                            <input
                                type="number"
                                step="0.01"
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
                                <p className="text-xs font-semibold text-emerald-600">
                                    Promo rate: {currency}{promoDailyPrice} / day
                                </p>
                            )}
                            {errors.discountPercentage && <p className="text-xs text-rose-500 font-medium">{errors.discountPercentage}</p>}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: SPECS & DESCRIPTION */}
            {activeTab === 'specs' && (
                <div className="space-y-5 sm:space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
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
                                    <option key={seats} value={seats}>{seats} Seats</option>
                                ))}
                            </select>
                            {errors.seatingCapacity && <p className="text-xs text-rose-500 font-medium">{errors.seatingCapacity}</p>}
                        </div>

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
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Description</label>
                        <textarea
                            rows={5}
                            placeholder="Describe condition, driving experience, or special rental rules..."
                            className={`${getInputClass(errors.description)} resize-none`}
                            value={car.description}
                            onChange={e => onChange('description', e.target.value)}
                        />
                        {errors.description && <p className="text-xs text-rose-500 font-medium">{errors.description}</p>}
                    </div>
                </div>
            )}

            {/* TAB 3: FEATURES & AMENITIES */}
            {activeTab === 'features' && (
                <div className="space-y-4 sm:space-y-5">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-slate-500">
                            Select all features included with this vehicle
                        </p>
                        {selectedFeatures.length > 0 && (
                            <button
                                type="button"
                                onClick={() => onChange('features', [])}
                                className="text-xs font-semibold text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                            >
                                Clear all
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {allFeatureOptions.map((feature) => {
                            const checked = selectedFeatures.includes(feature);
                            return (
                                <label
                                    key={feature}
                                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-xs font-medium cursor-pointer select-none transition-all ${
                                        checked
                                            ? 'border-slate-900 bg-slate-900 text-white'
                                            : 'border-slate-200 bg-slate-50/40 text-slate-600 hover:border-slate-300 hover:bg-white'
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleFeature(feature)}
                                        className="sr-only"
                                    />
                                    <span
                                        className={`flex items-center justify-center size-4 rounded border shrink-0 ${
                                            checked
                                                ? 'bg-white border-white text-slate-900'
                                                : 'border-slate-300 bg-white'
                                        }`}
                                    >
                                        {checked && (
                                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </span>
                                    <span>{feature}</span>
                                </label>
                            );
                        })}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                        <input
                            type="text"
                            placeholder="Add custom feature (e.g. Akrapovič Exhaust)..."
                            value={customFeature}
                            onChange={(e) => setCustomFeature(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddCustomFeature();
                                }
                            }}
                            className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/40 text-slate-800 placeholder-slate-400 focus:bg-white focus:border-slate-400 focus:outline-none"
                        />
                        <button
                            type="button"
                            onClick={handleAddCustomFeature}
                            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition-colors shrink-0"
                        >
                            + Add Feature
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default TabbedCarForm;