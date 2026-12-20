import React from 'react';

function FilterTabs({ tabs = [], activeTab, onTabChange, className = '' }) {
    if (!tabs.length) return null;

    return (
        <div className={`flex items-center overflow-x-auto pb-1 ${className}`}>
            <div className="inline-flex items-center p-1 bg-slate-100 border border-slate-200/80 rounded-xl gap-1">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.key;
                    const hasCount = tab.count !== undefined && tab.count !== null;

                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => onTabChange(tab.key)}
                            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                                isActive
                                    ? 'bg-white text-slate-900 border border-slate-200/70'
                                    : 'text-slate-500 hover:text-slate-800 border border-transparent'
                            }`}
                        >
                            <span>{tab.label}</span>
                            {hasCount && (
                                <span
                                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold transition-colors ${
                                        isActive
                                            ? 'bg-primary text-white'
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