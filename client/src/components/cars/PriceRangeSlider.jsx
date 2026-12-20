import React from 'react';

function PriceRangeSlider({
                              minLimit,
                              maxLimit,
                              minValue,
                              maxValue,
                              onChange,
                              currency = '$'
                          }) {
    const safeMin = Math.min(minValue, maxValue);
    const safeMax = Math.max(minValue, maxValue);
    const span = Math.max(1, maxLimit - minLimit);

    const leftPercent = ((safeMin - minLimit) / span) * 100;
    const rightPercent = ((safeMax - minLimit) / span) * 100;

    const handleMinChange = (e) => {
        const nextMin = Math.min(Number(e.target.value), safeMax - 1);
        onChange(nextMin, safeMax);
    };

    const handleMaxChange = (e) => {
        const nextMax = Math.max(Number(e.target.value), safeMin + 1);
        onChange(safeMin, nextMax);
    };

    return (
        <div className="space-y-2.5">
            {/* Top row: Label + Min / Max badge */}
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Daily Price Range
                </span>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md">
                    <span>{currency}{safeMin}</span>
                    <span className="text-slate-400 font-normal">–</span>
                    <span>{currency}{safeMax}</span>
                    <span className="text-[10px] font-normal text-slate-500">/ day</span>
                </div>
            </div>

            {/* Dual Range Track */}
            <div className="relative h-6 flex items-center select-none">
                <div className="w-full h-1.5 bg-slate-200 rounded-full relative">
                    <div
                        className="absolute h-full bg-primary rounded-full"
                        style={{
                            left: `${leftPercent}%`,
                            width: `${Math.max(0, rightPercent - leftPercent)}%`
                        }}
                    />
                </div>

                <input
                    type="range"
                    min={minLimit}
                    max={maxLimit}
                    step="1"
                    value={safeMin}
                    onChange={handleMinChange}
                    aria-label="Minimum daily price"
                    className="dual-range-input absolute w-full h-1.5 bg-transparent appearance-none pointer-events-none cursor-pointer"
                />

                <input
                    type="range"
                    min={minLimit}
                    max={maxLimit}
                    step="1"
                    value={safeMax}
                    onChange={handleMaxChange}
                    aria-label="Maximum daily price"
                    className="dual-range-input absolute w-full h-1.5 bg-transparent appearance-none pointer-events-none cursor-pointer"
                />
            </div>

            {/* Bottom boundary labels */}
            <div className="flex items-center justify-between text-[11px] text-slate-400 -mt-1">
                <span>{currency}{minLimit}</span>
                <span>{currency}{maxLimit}</span>
            </div>

            <style>{`
                .dual-range-input::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    pointer-events: auto;
                    width: 16px;
                    height: 16px;
                    border-radius: 9999px;
                    background: #ffffff;
                    border: 2px solid var(--color-primary, #2563eb);
                    cursor: grab;
                }
                .dual-range-input::-webkit-slider-thumb:active {
                    cursor: grabbing;
                    background: var(--color-primary, #2563eb);
                }
                .dual-range-input::-moz-range-thumb {
                    pointer-events: auto;
                    width: 16px;
                    height: 16px;
                    border-radius: 9999px;
                    background: #ffffff;
                    border: 2px solid var(--color-primary, #2563eb);
                    cursor: grab;
                }
                .dual-range-input::-moz-range-thumb:active {
                    cursor: grabbing;
                    background: var(--color-primary, #2563eb);
                }
            `}</style>
        </div>
    );
}

export default PriceRangeSlider;