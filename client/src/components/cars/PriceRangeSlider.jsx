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
        <div className="space-y-3">
            {/* Gornji red: Labela + Min / Max badge */}
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Daily Price Range
                </span>

                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 bg-slate-100/80 border border-slate-200/70 px-3 py-1 rounded-lg">
                    <span>{currency}{safeMin}</span>
                    <span className="text-slate-400 font-normal">—</span>
                    <span>{currency}{safeMax}</span>
                    <span className="text-[10px] font-medium text-slate-400">/ day</span>
                </div>
            </div>

            {/* Dual Range Track */}
            <div className="relative h-7 flex items-center select-none">
                {/* Pozadinska siva traka */}
                <div className="w-full h-1.5 bg-slate-200 rounded-full relative">
                    {/* Aktivni raspon između Min i Max */}
                    <div
                        className="absolute h-full bg-primary rounded-full"
                        style={{
                            left: `${leftPercent}%`,
                            width: `${Math.max(0, rightPercent - leftPercent)}%`
                        }}
                    />
                </div>

                {/* Lijevi (Min) slider */}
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

                {/* Desni (Max) slider */}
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

            {/* Donje oznake granica */}
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 -mt-1">
                <span>Min: {currency}{minLimit}</span>
                <span>Max: {currency}{maxLimit}</span>
            </div>

            {/* Inline stil za kružiće na range inputu */}
            <style>{`
                .dual-range-input::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    pointer-events: auto;
                    width: 18px;
                    height: 18px;
                    border-radius: 9999px;
                    background: #ffffff;
                    border: 2.5px solid var(--color-primary, #2563eb);
                    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.18);
                    cursor: grab;
                    transition: transform 0.15s ease, box-shadow 0.15s ease;
                }
                .dual-range-input::-webkit-slider-thumb:hover {
                    transform: scale(1.12);
                    box-shadow: 0 3px 10px rgba(37, 99, 235, 0.3);
                }
                .dual-range-input::-webkit-slider-thumb:active {
                    cursor: grabbing;
                    transform: scale(1.16);
                }
                .dual-range-input::-moz-range-thumb {
                    pointer-events: auto;
                    width: 18px;
                    height: 18px;
                    border-radius: 9999px;
                    background: #ffffff;
                    border: 2.5px solid var(--color-primary, #2563eb);
                    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.18);
                    cursor: grab;
                    transition: transform 0.15s ease;
                }
            `}</style>
        </div>
    );
}

export default PriceRangeSlider;