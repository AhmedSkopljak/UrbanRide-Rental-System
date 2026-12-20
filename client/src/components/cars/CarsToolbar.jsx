import React from 'react';

function CarsToolbar({
                         totalCount,
                         isSearchMode,
                         pickupLocation,
                         pickupDate,
                         returnDate,
                         activeFilterCount,
                         hasAnyFilterOrSearch,
                         sortBy,
                         onSortChange,
                         onClearAll
                     }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2.5">
                <p className="text-sm text-slate-500 font-medium">
                    Showing <span className="text-slate-900 font-semibold">{totalCount}</span>{' '}
                    {totalCount === 1 ? 'vehicle' : 'vehicles'}
                </p>

                {isSearchMode && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-primary font-semibold bg-primary/10 px-2.5 py-1 rounded-md">
                        <span>{pickupLocation}</span>
                        <span className="opacity-50">·</span>
                        <span>{pickupDate} → {returnDate}</span>
                    </span>
                )}

                {activeFilterCount > 0 && (
                    <span className="text-xs text-slate-700 font-medium bg-slate-100 px-2.5 py-1 rounded-md">
                        {activeFilterCount} {activeFilterCount === 1 ? 'filter' : 'filters'} active
                    </span>
                )}

                {hasAnyFilterOrSearch && (
                    <button
                        type="button"
                        onClick={onClearAll}
                        className="text-xs text-rose-600 hover:text-rose-700 font-semibold hover:bg-rose-50 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    >
                        Reset All
                    </button>
                )}
            </div>

            {/* Sort dropdown */}
            <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium hidden sm:inline">Sort:</span>
                <div className="relative">
                    <select
                        value={sortBy}
                        onChange={(e) => onSortChange(e.target.value)}
                        className="appearance-none pl-3 pr-8 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:border-primary cursor-pointer transition-colors"
                    >
                        <option value="default">Featured</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="discount-desc">Biggest Discount</option>
                        <option value="rating-desc">Highest Rated</option>
                        <option value="year-desc">Newest First</option>
                        <option value="year-asc">Oldest First</option>
                        <option value="seats-desc">Most Seats</option>
                    </select>
                    <svg
                        className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>
        </div>
    );
}

export default CarsToolbar;