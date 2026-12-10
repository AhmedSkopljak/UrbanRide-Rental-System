import React from 'react';

/**
 * Univerzalni segmented filter bar sa opcionim brojačima stavki.
 *
 * @param {Array<{ key: string, label: string, count?: number }>} tabs
 * @param {string} activeTab
 * @param {(key: string) => void} onTabChange
 * @param {string} [className]
 */
function FilterTabs({ tabs = [], activeTab, onTabChange, className = '' }) {
    if (!tabs.length) return null;

    return (
        <div className={`flex items-center overflow-x-auto pb-1 ${className}`}>
            <div className="inline-flex items-center p-1 bg-slate-100/80 border border-slate-200/60 rounded-xl gap-1">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.key;
                    const hasCount = tab.count !== undefined && tab.count !== null;

                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => onTabChange(tab.key)}
                            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                                isActive
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <span>{tab.label}</span>
                            {hasCount && (
                                <span
                                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold transition-colors ${
                                        isActive
                                            ? 'bg-slate-900 text-white'
                                            : 'bg-slate-200/70 text-slate-600'
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default FilterTabs;