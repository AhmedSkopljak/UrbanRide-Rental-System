import React from 'react';
import { assets } from "../../assets/assets.js";

function CarsSearchBar({
                           input,
                           onInputChange,
                           showFilters,
                           onToggleFilters,
                           activeFilterCount
                       }) {
    return (
        <div className="max-w-2xl mx-auto">
            <div className="flex items-center bg-white border border-slate-200/80 focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/10 pl-4 sm:pl-5 pr-2 h-14 rounded-2xl sm:rounded-full shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition-all duration-200">
                <img
                    src={assets.search_icon}
                    alt="search"
                    className="w-4 h-4 mr-3 opacity-40 shrink-0"
                />

                <input
                    onChange={(e) => onInputChange(e.target.value)}
                    value={input}
                    type="text"
                    placeholder="Search by brand, model, city, or fuel..."
                    className="w-full h-full outline-none text-slate-800 placeholder-slate-400 font-medium text-sm bg-transparent min-w-0"
                />

                {input && (
                    <button
                        type="button"
                        onClick={() => onInputChange('')}
                        aria-label="Clear search"
                        className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}

                <div className="h-6 w-px bg-slate-200/80 mx-2 shrink-0"></div>

                <button
                    type="button"
                    onClick={onToggleFilters}
                    className={`inline-flex items-center gap-2 px-4 h-10 rounded-xl sm:rounded-full text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer shrink-0 ${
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
    );
}

export default CarsSearchBar;