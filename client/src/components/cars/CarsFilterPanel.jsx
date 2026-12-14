import React from 'react';
import PriceRangeSlider from './PriceRangeSlider.jsx';

function SelectField({ label, value, onChange, defaultLabel, options, disabled = false }) {
    return (
        <div className="flex flex-col gap-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {label}
            </label>
            <div className="relative">
                <select
                    value={value}
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full appearance-none pl-3.5 pr-9 py-2.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <option value="">{defaultLabel}</option>
                    {options.map((opt) => {
                        const optValue = typeof opt === 'object' ? opt.value : opt;
                        const optLabel = typeof opt === 'object' ? opt.label : opt;
                        return (
                            <option key={optValue} value={optValue}>
                                {optLabel}
                            </option>
                        );
                    })}
                </select>
                <svg
                    className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </div>
        </div>
    );
}

function CarsFilterPanel({
                             filters,
                             onFilterChange,
                             onPriceRangeChange,
                             priceBounds,
                             filterOptions,
                             activeFilterCount,
                             onResetFilters,
                             onClose,
                             matchingCount,
                             currency = '$',
                             isLocationLocked = false
                         }) {
    return (
        <div className="max-w-4xl mx-auto mt-4 bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.07)] overflow-hidden transition-all duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-b border-slate-100">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">Filter Vehicles</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                        Narrow down the fleet by location, specs, or daily budget
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {activeFilterCount > 0 && (
                        <button
                            type="button"
                            onClick={onResetFilters}
                            className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                            Reset ({activeFilterCount})
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close filters"
                        className="size-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                        ✕
                    </button>
                </div>
            </div>

            {/* Body sa puno više prostora */}
            <div className="p-6 sm:p-8 space-y-7">
                {/* Red 1: Lokacija, Brend, Kategorija */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <SelectField
                        label="City"
                        value={filters.location}
                        onChange={(val) => onFilterChange('location', val)}
                        defaultLabel="All Cities"
                        options={filterOptions.locations}
                        disabled={isLocationLocked}
                    />

                    <SelectField
                        label="Brand"
                        value={filters.brand}
                        onChange={(val) => onFilterChange('brand', val)}
                        defaultLabel="All Brands"
                        options={filterOptions.brands}
                    />

                    <SelectField
                        label="Category"
                        value={filters.category}
                        onChange={(val) => onFilterChange('category', val)}
                        defaultLabel="All Categories"
                        options={filterOptions.categories}
                    />
                </div>

                {/* Red 2: Gorivo, Mjenjač, Sjedišta */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <SelectField
                        label="Fuel Type"
                        value={filters.fuel}
                        onChange={(val) => onFilterChange('fuel', val)}
                        defaultLabel="Any Fuel"
                        options={filterOptions.fuels}
                    />

                    <SelectField
                        label="Transmission"
                        value={filters.transmission}
                        onChange={(val) => onFilterChange('transmission', val)}
                        defaultLabel="Any Transmission"
                        options={filterOptions.transmissions}
                    />

                    <SelectField
                        label="Seats"
                        value={filters.minSeats}
                        onChange={(val) => onFilterChange('minSeats', val)}
                        defaultLabel="Any Capacity"
                        options={filterOptions.seats.map((s) => ({
                            value: String(s),
                            label: `${s}+ Seats`
                        }))}
                    />
                </div>

                {/* Red 3: Drag & Drop Price Range Slider + Diskretan On Sale toggle */}
                <div className="pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-7">
                        <PriceRangeSlider
                            minLimit={priceBounds.min}
                            maxLimit={priceBounds.max}
                            minValue={filters.minPrice ?? priceBounds.min}
                            maxValue={filters.maxPrice ?? priceBounds.max}
                            onChange={onPriceRangeChange}
                            currency={currency}
                        />
                    </div>

                    <div className="md:col-span-5 md:pl-4 md:border-l md:border-slate-100">
                        <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 hover:bg-slate-50 cursor-pointer select-none transition-colors">
                            <div>
                                <span className="text-xs font-bold text-slate-800 block">
                                    Discounted only
                                </span>
                                <span className="text-[11px] text-slate-400">
                                    Show vehicles on promo rate
                                </span>
                            </div>

                            <div className="relative shrink-0">
                                <input
                                    type="checkbox"
                                    checked={filters.onlyDiscounted}
                                    onChange={(e) => onFilterChange('onlyDiscounted', e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-10 h-5.5 bg-slate-200 rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4.5 after:w-4.5 after:transition-all peer-checked:after:translate-x-4.5 shadow-inner" />
                            </div>
                        </label>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 sm:px-8 py-4 bg-slate-50/70 border-t border-slate-100">
                <p className="text-xs text-slate-500 font-medium">
                    <span className="font-bold text-slate-900">{matchingCount}</span>{' '}
                    {matchingCount === 1 ? 'vehicle' : 'vehicles'} match your criteria
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                    Show {matchingCount} {matchingCount === 1 ? 'Car' : 'Cars'}
                </button>
            </div>
        </div>
    );
}

export default CarsFilterPanel;